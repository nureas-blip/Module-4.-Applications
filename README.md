# 🤖 Applications Module

[![App check](../../actions/workflows/check.yml/badge.svg)](../../actions/workflows/check.yml)

## Team Members

🦸 Channureas Tan

<!-- Replace with a link to your published app. -->
🌐 App: <https://nureas-blip.github.io/Module-4.-Applications/>

## About the app

Countries usually count the CO₂ released inside their own borders. This app compares that production-based number with consumption-based emissions, which count the emissions from making goods in the country where they get used. Pick a country to see which one is bigger, by how much, and how it has changed since 1990, in total or per person. It builds on Module 1, where the UK's consumption-based emissions turned out to be way above its production-based ones. Data: [Our World in Data](https://github.com/owid/co2-data) (CC BY).

- [Design document](design.md)
- [Assignment rubric](rubric.md)

## Running it

Preview from the JupyterHub with `make serve`. To run the tests:

    pip install -r requirements.txt
    playwright install --only-shell chromium
    make test

## License

The code is under the [MIT license](LICENSE). The data belong to Our World in Data and are used under CC BY.

## AI use

 I used an LLM to review the code, checked the app's numbers against my Module 1 notebook, found and fixed the tooltip problems.
