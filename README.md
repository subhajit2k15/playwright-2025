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

Generate a suite-named Allure report zip (email-ready format):
```powershell
# Runs tests in tests/<suite>, generates an Allure report folder named with suite+timestamp,
# and creates an email-ready zip containing the FULL report folder (recommended)
$env:SUITE='orangehrm'; npm run allure:run-suite
# or
npm run allure:run-suite orangehrm tests/orangehrm
```

This creates:
- `allure-report-<suite>-<timestamp>/` - Full interactive HTML report folder
- `allure-report-<suite>-<timestamp>.zip` - ZIP of full report folder (email-ready)
- `allure-report-<suite>-<timestamp>-single.html` - Single HTML file (for reference)
- `allure-report-<suite>-<timestamp>-email.zip` - ZIP containing single HTML (may have rendering issues)

**📧 For email delivery**: Use the full report ZIP (first one listed above). 
Recipients can extract and open `index.html` in any browser.

View a report from a ZIP file:
```powershell
npm run allure:view-zip allure-report-orangehrm-2025-12-07T21-01-50-220Z.zip
# or
npm run allure:view-zip allure-report-orangehrm-2025-12-07T21-01-50-220Z.zip 9000
```
This extracts the ZIP to a temporary folder and starts a local HTTP server to view the report.
The browser will open automatically at `http://localhost:8080` (or your specified port).

View the report locally (if already generated):
```powershell
npx allure open allure-report-orangehrm-<timestamp>
```

Generate a single-file Allure HTML from an existing report folder (advanced):
```powershell
node ./scripts/inlineAllureReport.js <report-folder> [output-file.html]
```

**⚠️ Note on single-file HTML**: Due to Allure being a complex Single Page Application, 
the single-file inlined HTML may show only a "loading" state when opened via `file://` protocol 
in some browsers. Use the full report ZIP for reliable delivery.

Notes:
- Allure results are written to `allure-results/` by the Playwright Allure reporter.
- The generator will look for `allure-results/` and create a timestamped folder `allure-report-<suite>-<timestamp>`.
- For email delivery, always use the full report ZIP for best compatibility.
