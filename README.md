# Playwright_2025 - Test & Reporting Shortcuts

Quick commands for running tests and generating reports.

Run tests:
```powershell
npm test
```

Playwright HTML report:
```powershell
npm run show-report
```

Generate Allure report and open it:
```powershell
npm run allure
```

Generate a suite-named Allure report zip (one-shot):
```powershell
# runs tests in tests/<suite>, generates an Allure report folder named with suite+timestamp,
# creates a single-file HTML for embedding and produces an email-ready zip containing the single HTML
$env:SUITE='orangehrm'; npm run allure:run-suite
# or
npm run allure:run-suite orangehrm tests/orangehrm
```

Generate a single-file Allure HTML from an existing report folder:
```powershell
node ./scripts/inlineAllureReport.js <report-folder> [output-file.html]
```

Notes:
- Allure results are written to `allure-results/` by the Playwright Allure reporter.
- The generator will look for `allure-results/` and create a timestamped folder `allure-report-<suite>-<timestamp>`.
- If you want the zip to contain the full report folder instead of the single HTML, run the generator script directly: `node ./scripts/generateAllure.js`.
