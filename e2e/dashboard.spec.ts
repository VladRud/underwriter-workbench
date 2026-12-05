import { expect, test } from '@playwright/test';

test('the work-queue tab is kept in the URL and the row menu opens the account', async ({
  page,
}) => {
  await page.goto('/dashboard');
  const queue = page.locator('app-work-queue');

  await page.getByRole('button', { name: 'Referrals (3)' }).click();
  await expect(page).toHaveURL(/\?wq-filter=referrals$/);
  await expect(queue.locator('tbody tr')).toHaveCount(3);

  await page.reload();
  await expect(page.getByRole('button', { name: 'Referrals (3)' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await expect(queue.locator('tbody tr')).toHaveCount(3);

  await page.getByRole('button', { name: 'Assigned to me (12)' }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
  await expect(queue.locator('tbody tr')).toHaveCount(15);

  await page.getByRole('button', { name: 'Task actions for Maritime Logistics Corp' }).click();
  await page.getByRole('menuitem', { name: 'Open account' }).click();
  await expect(page).toHaveURL(/\/accounts\/101$/);
});

test('My accounts keeps search, sort and page in the URL', async ({ page }) => {
  await page.goto('/dashboard');
  const accounts = page.locator('app-accounts-table');
  const rows = accounts.locator('tbody tr');
  await expect(rows).toHaveCount(10);

  await accounts.getByRole('button', { name: 'Next' }).click();
  await expect(page).toHaveURL(/\?acc-page=2$/);
  await expect(rows).toHaveCount(2);

  await accounts.getByRole('button', { name: 'Premium', exact: true }).click();
  await expect(page).toHaveURL(/\?acc-sort=premium$/);
  await expect(accounts.locator('th[aria-sort="ascending"]')).toHaveText('Premium');

  await accounts.getByRole('searchbox', { name: 'Search my accounts' }).fill('Maritime');
  await expect(page).toHaveURL(/acc-name_like=Maritime/);
  await expect(rows).toHaveCount(1);

  await page.reload();
  await expect(accounts.getByRole('searchbox', { name: 'Search my accounts' })).toHaveValue(
    'Maritime',
  );
  await expect(rows).toHaveCount(1);
  await expect(rows.first()).toContainText('Maritime Logistics Corp');
});

test('My accounts filters survive a reload', async ({ page }) => {
  await page.goto('/dashboard');
  const accounts = page.locator('app-accounts-table');
  const rows = accounts.locator('tbody tr');
  await expect(rows).toHaveCount(10);

  await accounts.getByRole('button', { name: 'Filter' }).click();
  await page.getByRole('menuitemcheckbox', { name: 'Pending' }).click();
  await page.getByRole('menuitemcheckbox', { name: 'CAUTIOUS' }).click();
  await page.keyboard.press('Escape');
  await expect(page).toHaveURL(/acc-status=Pending&acc-appetite=CAUTIOUS/);
  await expect(rows).toHaveCount(2);

  await page.reload();
  await expect(rows).toHaveCount(2);
  await accounts.getByRole('button', { name: 'Filter' }).click();
  await expect(page.getByRole('menuitemcheckbox', { name: 'Pending' })).toHaveAttribute(
    'aria-checked',
    'true',
  );
});

test('a filter picked while typing a search keeps the typed text', async ({ page }) => {
  await page.goto('/dashboard');
  const accounts = page.locator('app-accounts-table');
  await expect(accounts.locator('tbody tr')).toHaveCount(10);

  // Pick the filter within the 300 ms the search box waits before it sends the text.
  const search = accounts.getByRole('searchbox', { name: 'Search my accounts' });
  await search.fill('nor');
  await accounts.getByRole('button', { name: 'Filter' }).click();
  await page.getByRole('menuitemcheckbox', { name: 'Active' }).click();

  await expect(page).toHaveURL(/acc-status=Active.*acc-name_like=nor/);
  await expect(search).toHaveValue('nor');
});

test('no page scrolls sideways on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  for (const url of ['/dashboard', '/accounts/101']) {
    await page.goto(url);
    await expect(page.locator('main table').first()).toBeVisible();
    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(scrollWidth, url).toBe(360);
  }
});
