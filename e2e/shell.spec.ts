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

test('the header search opens an account', async ({ page }) => {
  await page.goto('/dashboard');
  await page.getByLabel('Search accounts').fill('mari');
  await page.getByRole('option', { name: 'Maritime Logistics Corp' }).click();
  await expect(page).toHaveURL(/\/accounts\/101$/);
});

test('the avatar menu switches the role', async ({ page }) => {
  await page.goto('/dashboard');
  await page.getByRole('button', { name: 'Account menu for Arthur Reed' }).click();
  await page.getByRole('menuitemradio', { name: 'Viewer' }).click();
  await expect(page.getByRole('menuitemradio', { name: 'Viewer' })).toHaveAttribute(
    'aria-checked',
    'true',
  );
});
