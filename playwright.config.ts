import { defineConfig, devices } from '@playwright/test';
import * as dotenv from 'dotenv';

// Load environment variables from tests/.env for local runs
dotenv.config({ path: './tests/.env', override: false });

const isCI = !!process.env.CI;

export default defineConfig({
  testDir: './tests',
  // Where Playwright stores test artifacts like traces/videos/screenshots
  outputDir: 'test-results',
  // Reporters for CLI and HTML report (keep attractive HTML + JUnit for CI)
  reporter: [
    ['list'],
    [
      'html',
      {
        outputFolder: 'playwright-report',
        open: 'never',
        // Embed attachments (screenshots) directly into the HTML report
        embedAttachments: true
      }
    ],
    ['junit', { outputFile: 'test-results/junit-results.xml' }]
  ],
  use: {
    baseURL: process.env.BASE_URL,
    // Run headed locally but force headless on CI
    headless: isCI,
    // Default artifact settings
    // Take screenshots for all tests (pass & fail) to make reports more visual
    screenshot: 'on',
    // Record video only for failures to save space
    video: 'retain-on-failure',
    // Keep trace on first retry for debugging flakes
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: {
        // Start from the Desktop Chrome device but allow the window to be fully
        // maximized by setting viewport null and passing --start-maximized.
        ...devices['Desktop Chrome'],
        // Remove deviceScaleFactor inherited from the device preset because
        // Playwright does not allow deviceScaleFactor with a null viewport.
        // Setting to undefined removes it from the options.
        // eslint-disable-next-line @typescript-eslint/ban-ts-comment
        // @ts-ignore
        deviceScaleFactor: undefined,
        viewport: null,
        launchOptions: {
          args: [
            '--start-maximized',
            '--disable-infobars',
            '--no-sandbox',
            '--disable-setuid-sandbox'
          ],
          // Increase timeout a bit on CI
          timeout: isCI ? 120000 : 0
        }
      },
    }
  ]
});
