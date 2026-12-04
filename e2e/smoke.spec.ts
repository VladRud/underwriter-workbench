import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('app boots without accessibility violations', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('app-root')).not.toBeEmpty();
  await expect(page).toHaveTitle('Dashboard · Underwriting Workbench');
  // Wait for the blocks' data, so axe checks the rendered content, not the skeletons.
  await expect(page.getByRole('button', { name: 'Assigned to me (12)' })).toBeVisible();
  await expect(page.getByRole('meter').first()).toBeVisible();
  await expect(page.getByText('Rate hardening in Cyber market')).toBeVisible();
  await expect(page.locator('app-accounts-table tbody tr').first()).toBeVisible();

  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations).toEqual([]);
});
