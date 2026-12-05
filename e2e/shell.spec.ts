import { expect, test } from '@playwright/test';

test('the nav leads to every page and highlights the active tab', async ({ page }) => {
  await page.goto('/dashboard');
  await expect(page.getByText('You have 12 open tasks.')).toBeVisible();

  for (const label of ['Brokers', 'Submissions', 'Organizations', 'Goals & Rules', 'Admin']) {
    await page.getByRole('link', { name: label, exact: true }).click();
    await expect(page.getByRole('heading', { name: `${label} is coming soon` })).toBeVisible();
    await expect(page.getByRole('link', { name: label, exact: true })).toHaveAttribute(
      'aria-current',
      'page',
    );
  }

  await page.getByRole('link', { name: 'Dashboard', exact: true }).click();
  await expect(page).toHaveURL(/\/dashboard$/);

  await page.goto('/accounts/101');
  await expect(page.getByRole('link', { name: 'Accounts', exact: true })).toHaveAttribute(
    'aria-current',
    'page',
  );
});
