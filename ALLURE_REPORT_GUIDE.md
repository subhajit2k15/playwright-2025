# Allure Report Single-File HTML Issue & Solution

## Problem

When generating a single-file inlined HTML version of the Allure report, the file shows only a "loading" indicator and never displays the actual content.

**Root Cause**: Allure's report is a complex Single Page Application (SPA) built with Vue.js/React that:
1. Loads assets (CSS, JS) dynamically
2. Fetches data from JSON files in the `data/` folder  
3. Expects to run in an HTTP context, not a `file://` protocol context

When opened directly as a file (`file:///path/to/report.html`), the browser's Same-Origin Policy (CORS) and other security restrictions prevent the app from loading external resources, even inlined ones.

## Solution

✅ **Recommended for email delivery**: Use the **full report ZIP** containing the complete folder structure.

### Option 1: Full Report ZIP (Recommended)
- File: `allure-report-<suite>-<timestamp>.zip`
- Contains: Complete Allure report with all assets and data files
- **Works everywhere**: Recipients simply extract and open `index.html`
- Size: ~1MB (highly compressible due to text-based assets)

### Option 2: View ZIP with HTTP Server
Use the helper command to extract and view a ZIP file:
```powershell
npm run allure:view-zip allure-report-orangehrm-2025-12-07T21-01-50-220Z.zip
# or with custom port
npm run allure:view-zip allure-report-orangehrm-2025-12-07T21-01-50-220Z.zip 9000
```

This:
1. Extracts the ZIP to a temporary folder
2. Starts a local HTTP server (default port 8080)
3. Opens the report in your default browser
4. Auto-cleans up temporary files when you stop the server (Ctrl+C)

### Option 3: Single-File HTML (Use with caution)
The single-file HTML (`allure-report-<suite>-<timestamp>-single.html`) is still generated for reference, but has rendering issues when opened via `file://` protocol. It may work in:
- Python: `python -m http.server 8000`
- Node: `npx http-server`
- Docker: `docker run -p 8000:80 -v $(pwd):/usr/share/nginx/html nginx`

## Recommendation

| Scenario | Use |
|----------|-----|
| Email delivery | Full report ZIP |
| Team sharing | Full report ZIP |
| Individual review | `npm run allure:view-zip` |
| CI/CD artifact | Full report ZIP |
| Single file embedding | Not recommended (use full ZIP instead) |

## Implementation Details

### Files Changed/Added

1. **scripts/viewReportFromZip.js** - New helper to extract and serve ZIP files
2. **package.json** - Added `adm-zip` dependency and `allure:view-zip` script
3. **README.md** - Updated with new commands and clarifications

### How to Use

**Run one-shot test + report generation:**
```powershell
$env:SUITE='orangehrm'; npm run allure:run-suite
```

**View the generated report ZIP:**
```powershell
npm run allure:view-zip allure-report-orangehrm-2025-12-07T21-01-50-220Z.zip
```

**Email the report:**
Simply attach `allure-report-<suite>-<timestamp>.zip` to your email. Recipients extract and open `index.html`.

## Summary

The issue is not a bug but a fundamental limitation of Allure's SPA architecture when served via `file://`. The solution is to use the full report ZIP, which works reliably in all scenarios and is the recommended approach for sharing test reports.
