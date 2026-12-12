# Design document

## Readers

The app is for people who worry if a country’s official emissions tell the real story. A reader picks a country and asks: does this country produce more emissions where things are created, or where they’re used?

## Data

The app is based on Module 1. In Task 4.4 I compared EXIOBASE with Our World in Data and found the UK’s consumption-based emissions were far higher than its production-based ones. The program receives the [Our World in Data CO₂ file](https://github.com/owid/co2-data) (owid-co2-data.csv, around 15 MB) directly from GitHub via URL, and the browser may read it directly, thus no copy is stored in this repo. It has four columns: "co2" (production-based, million tonnes), "consumption_co2" (consumption-based, million tonnes), "population" , in addition to the nation and year. Estimates based on consumption cover just the period 1990-2024 for 120 of the 223 nations in the collection.

I clicked United Kingdom with total emissions and lingered over 2022 to confirm with my notebook. Production is listed at 310.4 Mt and consumption at 499.8 Mt by the app. My saved Module 1 output shows 311.1 and 502.8. The difference is because Our World in Data has updated the information since then, so when I run the notebook cell again on today's dataset, it produces the same figures as the app. I also looked at China where consumption is lower than output (down 12% in 2024) which makes sense for a country that exports a lot of manufactured goods.

## Interactions

- Country (dropdown): Chooses the country. The chart redraws with its two lines. The caption offers the latest year, both figures, how much higher or lower consumption is and what it signifies.
- Measure (dropdown): switch from total emissions to emissions per capita. Emissions divided by population, as a way to compare large and small countries.
- First year (slider, 1990-2015): the starting point of the graphic, to zoom in on recent years. The chart constantly extends to the most recent year, but the slider is stopped at 2015 to maintain at least ten years on screen.
- When you hover over a line, a tooltip appears with the year and the exact value.

If a country has no consumption-based estimate, the chart is replaced with a message saying so. If the data can’t be loaded you’ll see an alert. While the file loads, the page shows "Loading data…". And the app never fills in a gap with made-up statistics.

## Path

Path 1: A web app published from web/ to GitHub Pages. It remains running with no one hosting it. There is no server, so it keeps running with no one hosting it.

## Dependencies

- DuckDB-WASM 1.32.0 (via jsDelivr): reads the CSV in the browser and executes the SQL queries. It is the same engine I used with ibis in the notebooks.
- Observable Plot 0.6.17 (from jsDelivr) produces the line chart, the legend and the tooltips.
- pytest and pytest-playwright: perform the tests in headless browser.
- playwright 1.65.2 (pinned): used to drive the browser in the testing. It has to be pinned because the GitHub Actions test image only has the browser for version 1.65.2. When Playwright released a newer version, the unpinned install looked for a browser that was not in the image and every test failed. Pinning it sorted that.

The two browser libraries are loaded at fixed versions, so the app still works when they change.

## Tests

The tests in tests/ open the app in a headless browser and fail if the browser produces any console error. They check that: 
- the chart draws with the UK as default 
- the UK shows consumption higher than production (same as Module 1) 
- China shows consumption lower than production 
- the per person option changes the units 
- changing the country redraws the chart 
- page fits a phone screen 
- a country with no estimate (Monaco) shows a message and no chart 
- a failed download shows an alert

They wouldn't catch a false value that nevertheless indicates the right way, like a units mistake that puts consumption above output. They also wouldn't notice a future version of the data that alters the numbers, they only check one phone width, and they don't check what the tooltips look like, which is how I missed the tooltip error until I looked at the app myself. 

## License

I used the MIT license for the code. It's short, it's a variation on a course template, and it's easiest for someone else to reuse under a permissive license. Our World in Data publishes its CO₂ data under CC BY. TThis allows use and redistribution provided they are credited. The app does not copy the data into the repo, it reads the file from Our World in Data's github and credits them on the page, so it meets that criterion. The two libraries that the app uses are also open source under permissive licenses (DuckDB-WASM is MIT licensed and Observable Plot is ISC licensed) therefore they may be used in an MIT licensed app.

## Accessibility and layout

I examined the app on phone width with the browser's device toolbar and a test check indicates the page doesn't scroll horizontally at 390 pixels. The controls are all standard HTML elements with labels, so they respond to Tab and the arrow keys, which I confirmed manually. The two lines have different hues and line styles (solid blue and dashed red), and the caption labels both so that someone who cannot distinguish the colors can still distinguish the lines. I noticed that the tooltips in dark mode had light text on a white box, therefore I made the tooltip backdrop color the same as the page background color. Also the years in the tooltips were showing as '2,019' so I modified them to show plain years.
