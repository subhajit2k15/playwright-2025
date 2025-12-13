# Playwright 2025 - OrangeHRM Test Automation

## Project Description

This project is a comprehensive test automation suite built with Playwright for testing the OrangeHRM (Human Resource Management) demo application. It includes end-to-end tests for login functionality and dashboard features, designed to validate the core user workflows in a modern HR system.

The project demonstrates best practices in:
- Playwright test framework usage
- Page Object Model patterns
- CI/CD integration with GitHub Actions
- Cross-browser testing
- Test reporting and artifact management

## Features

- **Login Testing**: Validates authentication flows including valid login, invalid credentials, and blank field validation
- **Dashboard Testing**: Comprehensive testing of dashboard widgets and features
- **CI/CD Integration**: Automated testing with GitHub Actions, including caching and artifact uploads
- **Cross-Platform Support**: Runs on Windows, Linux, and macOS
- **Reporting**: HTML reports with embedded screenshots, JUnit XML for CI integration
- **Environment Management**: Support for multiple environments via environment variables

## Project Setup

### Prerequisites

- Node.js 20.x or later
- npm (comes with Node.js)
- Git

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/subhajit2k15/playwright-2025.git
   cd playwright-2025
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Install Playwright browsers:**
   ```bash
   npx playwright install --with-deps
   ```

### Environment Configuration

Create a `.env` file in the `tests/` directory (already included in repository):

```env
# OrangeHRM Demo Site
BASE_URL=https://opensource-demo.orangehrmlive.com

# Default credentials (demo site)
OHRM_USER=Admin
OHRM_PASS=admin123
```

For production testing, set repository secrets in GitHub:
- `BASE_URL`: Your OrangeHRM instance URL
- `OHRM_USER`: Admin username
- `OHRM_PASS`: Admin password

### VS Code Setup

For the best development experience with Playwright, set up the following in Visual Studio Code:

1. **Install Playwright Extension:**
   - Open VS Code
   - Go to Extensions (Ctrl+Shift+X)
   - Search for "Playwright Test for VSCode"
   - Install the official Playwright extension by Microsoft

2. **Extension Features:**
   - **Test Explorer**: View and run tests directly from VS Code
   - **Debug Tests**: Set breakpoints and debug test execution
   - **Code Generation**: Generate test code by recording interactions
   - **Test Results**: View test output and screenshots inline

3. **Configure Extension:**
   - The extension will automatically detect your Playwright configuration
   - Test files will appear in the Test Explorer sidebar
   - Click the play button next to any test to run it

4. **Debug Configuration (optional):**
   - The extension provides built-in debug configurations
   - Press F5 or go to Run → Start Debugging
   - Select "Debug Playwright Test" configuration

5. **Code Generation:**
   ```bash
   # Generate test code by recording browser interactions
   npx playwright codegen https://opensource-demo.orangehrmlive.com
   ```
   - This opens a browser where you can interact with the site
   - Playwright generates the corresponding test code automatically

## Running Tests

### Local Development

**Run all tests:**
```bash
npm test
# or
npx playwright test
```

**Run tests in headed mode (visible browser):**
```bash
npm run test:headed
# or
npx playwright test --headed
```

**Run specific test files:**
```bash
# Login tests only
npx playwright test tests/orangehrm/login.spec.ts

# Dashboard tests only
npx playwright test tests/orangehrm/dashboard.spec.ts

# Advanced dashboard tests only
npx playwright test tests/orangehrm/dashboard-advanced.spec.ts

# Multiple files
npx playwright test tests/orangehrm/login.spec.ts tests/orangehrm/dashboard.spec.ts
```

**Run with custom reporters:**
```bash
# Line reporter (concise)
npx playwright test --reporter=line

# HTML report (default)
npx playwright test --reporter=html

# JUnit XML for CI
npx playwright test --reporter=junit
```

**View test reports:**
```bash
npm run show-report
# or
npx playwright show-report
```

### CI/CD Commands

The project includes automated CI/CD via GitHub Actions:

**Full CI Pipeline** (runs on push/PR to main):
- Includes all tests, browser caching, and comprehensive artifact uploads
- Workflow file: `.github/workflows/ci.yml`

**Smoke Tests** (focused on core functionality):
- Runs only login and dashboard tests
- Faster execution for quick validation
- Workflow file: `.github/workflows/smoke.yml`

**Manual workflow triggers:**
- Go to GitHub repository → Actions tab
- Select "Smoke Tests" or "Playwright CI"
- Click "Run workflow"

## Test Descriptions

### Test Files Overview

The project contains 4 test files with 13 total tests:

1. `tests/example/example.spec.ts` - 2 tests (Playwright getting started examples)
2. `tests/orangehrm/login.spec.ts` - 3 tests (authentication validation)
3. `tests/orangehrm/dashboard.spec.ts` - 5 tests (basic dashboard features)
4. `tests/orangehrm/dashboard-advanced.spec.ts` - 5 tests (advanced dashboard features)

### Detailed Test Breakdown

#### `tests/orangehrm/login.spec.ts` (3 tests)

**Valid Login - should log in and show dashboard**
- Fills username/password with valid credentials
- Clicks login button
- Verifies URL contains 'dashboard'
- Confirms dashboard heading is visible
- Logs out to reset state

**Invalid Login - should show error message and not log in**
- Uses invalid credentials
- Attempts to find error alert or "Invalid credentials" text
- Ensures user dropdown is not visible (not logged in)

**Blank Credentials - should validate and not log in**
- Submits empty form
- Checks for "Required" validation messages or error alerts
- Ensures user dropdown is hidden

#### `tests/orangehrm/dashboard.spec.ts` (5 tests)

**Dashboard - heading is visible**
- Verifies the main "Dashboard" heading is displayed

**Dashboard - Quick Launch has Assign Leave**
- Confirms "Quick Launch" section exists
- Validates "Assign Leave" link is present

**Dashboard - Time At Work widget is present**
- Checks for "Time at Work" widget text
- Falls back to verifying any dashboard widget exists

**Dashboard - Employee Distribution chart visible**
- Looks for "Employee Distribution by Subunit" heading
- Falls back to checking for SVG/canvas chart elements

**Dashboard - Latest News or Announcements section visible**
- Searches for "Latest News" section
- Falls back to confirming dashboard heading is still visible

#### `tests/orangehrm/dashboard-advanced.spec.ts` (5 tests)

**Dashboard - Employee Distribution by Subunit chart has legend**
- Verifies chart contains subunit names (Engineering, Human Resources, New York Sales Office)

**Dashboard - Quick Launch has Leave List**
- Confirms "Quick Launch" section
- Validates "Leave List" link is available

**Dashboard - Time at Work widget shows current time**
- Checks "Time at Work" widget presence
- Looks for time-related elements like "Punched In" status

**Dashboard - Employee Distribution by Location is visible**
- Verifies "Employee Distribution by Location" chart/section exists

**Dashboard - My Actions section has pending actions**
- Confirms "My Actions" section is visible
- Optionally checks for action items (may be empty in demo)

### Test Architecture

- **Before Each:** Navigate to base URL and perform login
- **After Each:** Attempt logout to reset application state
- **Assertions:** Use Playwright's expect API with appropriate timeouts
- **Error Handling:** Try-catch blocks for robust element detection
- **Timeouts:** 3-7 seconds for UI elements, 5 seconds for navigation

## Scripts and Commands

### NPM Scripts (defined in package.json)

```json
{
  "test": "npx playwright test",
  "test:headed": "npx playwright test --headed",
  "show-report": "npx playwright show-report",
  "report": "npx playwright show-report",
  "run-suite-report": "node ./scripts/runSuiteReport.js"
}
```

### Custom Scripts

**Generate Suite Report:**
```bash
npm run run-suite-report -- orangehrm tests/orangehrm
```
- Runs specified tests
- Renames report folder with timestamp
- Creates ZIP archive
- Generates `latest-report.json` and preview image
- Auto-opens report (skips in CI)

## CI/CD Configuration

### GitHub Actions Workflows

**ci.yml** - Full CI Pipeline:
- Triggers: Push/PR to main
- Runs all tests with comprehensive reporting
- Uploads: HTML report, test results, JUnit XML
- Includes browser caching and Xvfb for Linux

**smoke.yml** - Smoke Tests:
- Triggers: Push/PR to main, manual dispatch
- Runs only core login and dashboard tests
- Faster execution (20 min timeout)
- Minimal artifacts (only on failure)

### Environment Variables in CI

Set these as repository secrets:
- `BASE_URL`: Application URL
- `OHRM_USER`: Test username
- `OHRM_PASS`: Test password

## Troubleshooting

### Common Issues

**Tests failing with "Missing X server"**
- On Linux CI: Ensure Xvfb is installed and `xvfb-run` is used
- Local: Run in headless mode or install X11

**Browser installation fails**
```bash
npx playwright install --with-deps --force
```

**Environment variables not loading**
- Ensure `.env` file exists in `tests/` directory
- Check dotenv configuration in `playwright.config.ts`

**Slow test execution**
- Use browser caching in CI
- Run tests in parallel (Playwright does this by default)

### Debug Commands

**Run with debug logging:**
```bash
DEBUG=pw:api npx playwright test
```

**Run single test with video:**
```bash
npx playwright test --video=retain-on-failure tests/orangehrm/login.spec.ts
```

**Generate code for element selection:**
```bash
npx playwright codegen https://opensource-demo.orangehrmlive.com
```

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/new-tests`
3. Add tests following existing patterns
4. Run tests locally: `npm test`
5. Commit changes: `git commit -m "feat: add new test cases"`
6. Push and create PR

### Code Standards

- Use descriptive test names
- Include appropriate assertions with timeouts
- Handle edge cases with try-catch
- Follow Playwright best practices
- Update documentation for new features

## License

ISC License - See package.json for details.

## Support

For issues or questions:
- Check existing GitHub issues
- Review test failure screenshots/videos
- Ensure environment variables are set correctly
- Verify OrangeHRM application is accessible