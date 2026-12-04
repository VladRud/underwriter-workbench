import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('app boots without accessibility violations', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('app-root')).not.toBeEmpty();
  await expect(page).toHaveTitle('Dashboard · Underwriting Workbench');

  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations).toEqual([]);
});
