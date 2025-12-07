# Allure reporting removed

Allure reporting and helper scripts have been removed from this project. The team has decided to rely on Playwright's built-in reporting (HTML + JUnit) instead.

If you previously used the Allure artifacts or scripts, please remove references to them from your CI pipelines. The Playwright HTML report is visually rich and supports embedded screenshots and attachments.

To view the Playwright HTML report after a test run:

```powershell
npx playwright show-report
```

For CI systems, the JUnit XML is produced at `test-results/junit-results.xml` and can be consumed by most CI reporters.

If you need assistance re-creating any Allure-like features using Playwright's reporters, I can help implement them.
