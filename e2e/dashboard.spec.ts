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

test('My accounts keeps sort and page in the URL', async ({ page }) => {
  await page.goto('/dashboard');
  const accounts = page.locator('app-accounts-table');
  const rows = accounts.locator('tbody tr');
  await expect(rows).toHaveCount(10);

  await accounts.getByRole('button', { name: 'Next' }).click();
  await expect(page).toHaveURL(/\?acc-page=2$/);

  await accounts.getByRole('button', { name: 'Premium', exact: true }).click();
  await expect(page).toHaveURL(/\?acc-sort=premium$/);
  await expect(accounts.locator('th[aria-sort="ascending"]')).toHaveText('Premium');

  await page.reload();
  await expect(accounts.locator('th[aria-sort="ascending"]')).toHaveText('Premium');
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

  // In either order: on a slow machine the search may reach the URL before the filter does.
  await expect(page).toHaveURL(/acc-status=Active/);
  await expect(page).toHaveURL(/acc-name_like=nor/);
  await expect(search).toHaveValue('nor');
});

test('no page scrolls sideways on a phone or a tablet', async ({ page }) => {
  for (const width of [360, 768]) {
    await page.setViewportSize({ width, height: 1024 });
    for (const url of ['/dashboard', '/accounts/101']) {
      await page.goto(url);
      await expect(page.locator('main table').first()).toBeVisible();
      const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(scrollWidth, `${url} at ${width}px`).toBe(width);
    }
  }
});

test('the work queue rows move with the arrow keys and Enter opens the account', async ({
  page,
}) => {
  await page.goto('/dashboard');
  const rows = page.locator('app-work-queue tbody tr');
  await expect(rows).toHaveCount(15);

  await rows.first().focus();
  await page.keyboard.press('ArrowDown');
  await expect(rows.nth(1)).toBeFocused();
  await expect(rows.nth(1)).toHaveAttribute('tabindex', '0');
  await expect(rows.first()).toHaveAttribute('tabindex', '-1');

  // The client cell starts with the account name, the line under it.
  const client = await rows.nth(1).getByRole('cell').nth(1).innerText();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/accounts\/\d+$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(client.split('\n')[0]);
});

test('going back to the dashboard reuses the account list instead of asking again', async ({
  page,
}) => {
  await page.goto('/dashboard');
  await expect(page.locator('app-accounts-table tbody tr')).toHaveCount(10);
  await page.getByRole('button', { name: 'Task actions for Maritime Logistics Corp' }).click();
  await page.getByRole('menuitem', { name: 'Open account' }).click();
  await expect(page).toHaveURL(/\/accounts\/101$/);

  let listRequests = 0;
  page.on('request', (request) => {
    if (/\/api\/accounts\?/.test(request.url())) listRequests++;
  });
  await page.goBack();
  await expect(page.locator('app-accounts-table tbody tr')).toHaveCount(10);
  expect(listRequests).toBe(0);
});
