// Libraries load from a CDN at fixed versions, so the app keeps working when a library changes.
import * as duckdb from "https://cdn.jsdelivr.net/npm/@duckdb/duckdb-wasm@1.32.0/+esm";
import * as Plot from "https://cdn.jsdelivr.net/npm/@observablehq/plot@0.6.17/+esm";

const DATA_URL = "https://raw.githubusercontent.com/owid/co2-data/master/owid-co2-data.csv";

const country = document.querySelector("#country");
const measure = document.querySelector("#measure");
const start = document.querySelector("#start");
const startLabel = document.querySelector("#start-label");
const chart = document.querySelector("#chart");
const caption = document.querySelector("#caption");

const units = {
  total: "million tonnes of CO₂ per year",
  person: "tonnes of CO₂ per person per year",
};

const p1 = "Production (where it is emitted)";
const c1 = "Consumption (where the goods are used)";

let con;

async function query(sql) {
  const result = await con.query(sql);
  return result.toArray().map((row) => row.toJSON());
}

// Show a message in place of the chart: while loading, when a choice has no data, or when
// something fails. Never fill the gap with made-up numbers.
function message(text, { alert = false } = {}) {
  const p = document.createElement("p");
  p.id = "status";
  p.textContent = text;
  if (alert) p.setAttribute("role", "alert");
  chart.replaceChildren(p);
}

// Start DuckDB in a background worker, the same database we used from ibis in Python, and
// read the file once.
async function load() {
  const bundle = await duckdb.selectBundle(duckdb.getJsDelivrBundles());
  const workerUrl = URL.createObjectURL(
    new Blob([`importScripts("${bundle.mainWorker}");`], { type: "text/javascript" })
  );
  const db = new duckdb.AsyncDuckDB(new duckdb.VoidLogger(), new Worker(workerUrl));
  await db.instantiate(bundle.mainModule, bundle.pthreadWorker);
  con = await db.connect();

  // Rows without an ISO code are regions such as "World" or "Europe".
  await con.query(`
    CREATE TABLE emissions AS
        SELECT country, year::INTEGER AS year, co2::DOUBLE AS co2,
           consumption_co2::DOUBLE AS consumption_co2, population::DOUBLE AS population
    FROM read_csv('${DATA_URL}')
    WHERE iso_code IS NOT NULL AND NOT starts_with(iso_code, 'OWID')
  `);

  const countries = await query("SELECT DISTINCT country FROM emissions ORDER BY country");
  country.replaceChildren(...countries.map((row) => new Option(row.country, row.country)));
  country.value = "United Kingdom";
}

// Each time a control changes, query the data again and redraw the chart.
async function update() {
  startLabel.value = start.value;
  const name = country.value.replaceAll("'", "''");
  const pp = measure.value == "person";
  const rows = await query(`
    SELECT year, co2, consumption_co2, population
    FROM emissions
    WHERE country = '${name}' AND year >= ${start.value}
      AND co2 IS NOT NULL AND consumption_co2 IS NOT NULL
      ${pp ? "AND population IS NOT NULL" : ""}
    ORDER BY year
  `);

  if (rows.length === 0) {
    message(`There is no consumption-based estimate for ${country.value} from ${start.value} onward, so the two measures cannot be compared.`);
    caption.textContent = "Try another country or an earlier first year.";
    return;
  }

  const fix = (v, r) => (pp ? (v * 1e6) / r.population : v);
  const prod = rows.map((r) => ({ year: r.year, value: fix(r.co2, r), type: p1 }));
  const cons = rows.map((r) => ({ year: r.year, value: fix(r.consumption_co2, r), type: c1 }));

  chart.replaceChildren(
    Plot.plot({
      width: chart.clientWidth,
      height: 360,
      marginLeft: 60,
      x: { label: "Year", tickFormat: "d" },
      y: { label: units[measure.value], grid: true, zero: true },
      color: { legend: true, domain: [p1, c1], range: ["#0969da", "#d1242f"] },
      marks: [
        Plot.lineY(prod, { x: "year", y: "value", stroke: "type", tip: { format: { x: (d) => String(d) } } }),
        Plot.lineY(cons, { x: "year", y: "value", stroke: "type", strokeDasharray: "6,4", tip: { format: { x: (d) => String(d) } } }),
      ],
    })
  );
    const curr = rows[rows.length - 1];
  const a = fix(curr.co2, curr);
  const b = fix(curr.consumption_co2, curr);
  const pct = Math.abs((b - a) / a) * 100;
  const dig = pp ? 2 : 1;
  const way = b > a ? "higher" : "lower";
  const what = b > a
    ? "imports more emissions in goods than it exports"
    : "exports more emissions in goods than it imports";

  caption.textContent =
    `In ${curr.year}, ${country.value}'s consumption-based emissions (dashed red line) were ${b.toLocaleString("en-US", { minimumFractionDigits: dig, maximumFractionDigits: dig })} ` +
    `and its production-based emissions (solid blue line) were ${a.toLocaleString("en-US", { minimumFractionDigits: dig, maximumFractionDigits: dig })} ${units[measure.value]}. ` +
    `Consumption was ${pct.toFixed(0)}% ${way}, so ${country.value} ${what}.`;
}

try {
  await load();
} catch (error) {
  message(
    `The data could not be loaded (${error.message}). Check your connection and reload the page.`,
    { alert: true }
  );
  throw error;
}

document.querySelector("#controls").addEventListener("input", update);

// Redraw at the new width once the reader stops resizing the window.
let resizeTimer;
window.addEventListener("resize", () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(update, 200);
});

await update();
