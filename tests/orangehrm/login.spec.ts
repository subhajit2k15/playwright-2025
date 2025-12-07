import { test, expect } from '@playwright/test';

const BASE = process.env.BASE_URL || 'https://opensource-demo.orangehrmlive.com';
const VALID_USER = process.env.OHRM_USER || 'Admin';
const VALID_PASS = process.env.OHRM_PASS || 'admin123';

test.describe('OrangeHRM Login', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(BASE);
  });

  test('Valid Login - should log in and show dashboard', async ({ page }) => {
    await page.getByPlaceholder('Username').fill(VALID_USER);
    await page.getByPlaceholder('Password').fill(VALID_PASS);
    await page.getByRole('button', { name: 'Login' }).click();

    // Verify navigation to dashboard (URL or dashboard text)
    await expect(page).toHaveURL(/.*dashboard.*/, { timeout: 5000 });
    await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible({ timeout: 5000 });

    // If present, try to log out to reset state. Use a safe check for the dropdown.
    const userDropdown = page.locator('.oxd-userdropdown-name');
    if (await userDropdown.count() > 0) {
      await userDropdown.click();
      await page.getByRole('menuitem', { name: 'Logout' }).click();
      await expect(page.getByRole('button', { name: 'Login' })).toBeVisible();
    }
  });

  test('Invalid Login - should show error message and not log in', async ({ page }) => {
    await page.getByPlaceholder('Username').fill('baduser');
    await page.getByPlaceholder('Password').fill('badpass');
    await page.getByRole('button', { name: 'Login' }).click();

    // Look for common error indicators: an alert block or the text 'Invalid credentials' or 'Invalid'
    try {
      await expect(page.locator('.oxd-alert-content')).toBeVisible({ timeout: 3000 });
    } catch {
      await expect(page.locator('text=Invalid credentials')).toBeVisible({ timeout: 2000 });
    }

    // Ensure user dropdown is not visible
    await expect(page.locator('.oxd-userdropdown-name')).toBeHidden();
  });

  test('Blank Credentials - should validate and not log in', async ({ page }) => {
    // Clear any values explicitly then click login
    await page.getByPlaceholder('Username').fill('');
    await page.getByPlaceholder('Password').fill('');
    await page.getByRole('button', { name: 'Login' }).click();

    // Some forms show inline validation messages like 'Required' or an alert.
    try {
      await expect(page.locator('text=Required')).toBeVisible({ timeout: 3000 });
    } catch {
      try {
        await expect(page.locator('.oxd-alert-content')).toBeVisible({ timeout: 2000 });
      } catch {
        // final fallback: ensure we didn't log in
        await expect(page.locator('.oxd-userdropdown-name')).toBeHidden();
      }
    }

    await expect(page.locator('.oxd-userdropdown-name')).toBeHidden();
  });
});
