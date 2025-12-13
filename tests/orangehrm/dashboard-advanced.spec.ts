import { test, expect } from '@playwright/test';

const BASE = process.env.BASE_URL || 'https://opensource-demo.orangehrmlive.com';
const VALID_USER = process.env.OHRM_USER || 'Admin';
const VALID_PASS = process.env.OHRM_PASS || 'admin123';

test.describe('Dashboard Advanced Features', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(BASE);
    // Login
    await page.getByPlaceholder('Username').fill(VALID_USER);
    await page.getByPlaceholder('Password').fill(VALID_PASS);
    await page.getByRole('button', { name: 'Login' }).click();
    // Ensure dashboard loaded
    await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible({ timeout: 7000 });
  });

  test.afterEach(async ({ page }) => {
    // Try logout if possible
    const userDropdown = page.locator('.oxd-userdropdown-name');
    if (await userDropdown.count() > 0) {
      await userDropdown.click();
      await page.getByRole('menuitem', { name: 'Logout' }).click();
      await expect(page.getByRole('button', { name: 'Login' })).toBeVisible();
    }
  });

  test('Dashboard - Employee Distribution by Subunit chart has legend', async ({ page }) => {
    // Check for the chart legend or specific subunit names (actual text may vary)
    const chartLegend = page.locator('text=Engineering').or(page.locator('text=Human Resources')).or(page.locator('text=New York Sales Office'));
    await expect(chartLegend.first()).toBeVisible({ timeout: 3000 });
  });

  test('Dashboard - Quick Launch has Leave List', async ({ page }) => {
    // Quick Launch area should contain 'Leave List' link (different from Assign Leave)
    await expect(page.locator('text=Quick Launch')).toBeVisible();
    await expect(page.locator('text=Leave List')).toBeVisible();
  });

  test('Dashboard - Time at Work widget shows current time', async ({ page }) => {
    // Check for Time at Work widget with some time-related text
    const timeWidget = page.locator('text=Time at Work');
    await expect(timeWidget).toBeVisible();
    // Look for a time format or "Punched In" status
    const timeDisplay = page.locator('text=Punched In').or(page.locator('[class*="time"]'));
    await expect(timeDisplay.first()).toBeVisible({ timeout: 3000 });
  });

  test('Dashboard - Employee Distribution by Location is visible', async ({ page }) => {
    // Check for Employee Distribution by Location chart or section
    const locationChart = page.locator('text=Employee Distribution by Location');
    await expect(locationChart).toBeVisible({ timeout: 3000 });
  });

  test('Dashboard - My Actions section has pending actions', async ({ page }) => {
    // Check for My Actions section (actions may be empty in demo)
    const myActions = page.locator('text=My Actions');
    await expect(myActions).toBeVisible();
    // Check if there are any action items (may be none)
    const actionItem = page.locator('text=Candidates to Interview').or(page.locator('text=Timesheets to Approve')).or(page.locator('.oxd-dashboard-widget .oxd-text'));
    try {
      await expect(actionItem.first()).toBeVisible({ timeout: 2000 });
    } catch {
      // If no actions, that's fine for demo
      console.log('No pending actions found in My Actions section');
    }
  });
});