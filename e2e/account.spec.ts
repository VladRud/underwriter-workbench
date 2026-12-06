import { expect, test } from '@playwright/test';

test('the account page shows every block', async ({ page }) => {
  await page.goto('/accounts/101');
  await expect(
    page.getByRole('heading', { level: 1, name: 'Maritime Logistics Corp' }),
  ).toBeVisible();
  await expect(page).toHaveTitle('Account · Underwriting Workbench');

  const table = page.locator('app-policies-table');
  await expect(table.locator('tbody tr')).toHaveCount(4);
  await expect(table.locator('tfoot')).toContainText('TOTAL (4)');
  await expect(table.locator('tfoot')).toContainText('$1,150,000');
  await expect(page.getByText('Marine Cargo: 54.3%')).toBeVisible();
  await expect(page.getByText('Offer 5% premium discount')).toBeVisible();
  await expect(page.getByText('Policy Renewal - Auto Insurance 5/15/25')).toBeVisible();
});

test('a policy card highlights its row in the policies table', async ({ page }) => {
  await page.goto('/accounts/101');
  await page
    .locator('app-policy-cards')
    .getByRole('button', { name: /Umbrella/ })
    .click();

  const row = page.locator('app-policies-table tbody tr', { hasText: 'Umbrella' });
  await expect(row).toHaveAttribute('data-state', 'selected');
  await expect(row).toBeFocused();
  await expect(row).toBeInViewport();
});

test('"See all factors" scrolls to Winnability, and its tabs move with the arrow keys', async ({
  page,
}) => {
  await page.goto('/accounts/101');
  await page.getByRole('link', { name: 'See all factors' }).click();
  await expect(page).toHaveURL(/\/accounts\/101#winnability$/);
  await expect(page.getByRole('heading', { name: 'Account Details' })).toBeInViewport();

  await page.getByRole('tab', { name: 'Winnability' }).focus();
  await page.keyboard.press('ArrowDown');
  await expect(
    page.getByRole('tab', { name: 'Exposure Review & Suggested Coverage' }),
  ).toBeFocused();
});

test('messages and policies are searched and filtered on the page', async ({ page }) => {
  await page.goto('/accounts/101');
  const messages = page.locator('app-communication');
  await expect(messages.locator('app-message-card')).toHaveCount(4);

  await page.getByLabel('Search messages').fill('chen');
  await expect(messages.locator('app-message-card')).toHaveCount(1);
  await page.getByLabel('Search messages').fill('');
  await messages.getByRole('button', { name: 'Filter' }).click();
  await page.getByRole('menuitemcheckbox', { name: 'Responded' }).click();
  await page.keyboard.press('Escape');
  await expect(messages.locator('app-message-card')).toHaveCount(1);

  const policies = page.locator('app-policies-table');
  await policies.getByRole('button', { name: 'Filter' }).click();
  await page.getByRole('menuitemcheckbox', { name: 'Umbrella' }).click();
  await page.keyboard.press('Escape');
  await expect(policies.locator('tbody tr')).toHaveCount(1);
  await expect(policies.locator('tfoot')).toContainText('TOTAL (1)');
  await expect(policies.locator('tfoot')).toContainText('$275,000');

  await page.getByLabel('Search policies').fill('nothing like this');
  await expect(policies.getByText('No policies match the filters.')).toBeVisible();
});

test('opening another account replaces every block', async ({ page }) => {
  await page.goto('/accounts/101');
  await expect(page.locator('app-policies-table tbody tr')).toHaveCount(4);
  await page.getByLabel('Search policies').fill('umbrella');
  await expect(page.locator('app-policies-table tbody tr')).toHaveCount(1);

  await page.getByLabel('Search accounts').fill('namex');
  await page.getByRole('option', { name: 'NAMEX Tech Solutions' }).click();
  await expect(page).toHaveURL(/\/accounts\/102$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('NAMEX Tech Solutions');
  await expect(page.locator('app-policy-cards')).not.toContainText('Marine Cargo');
  await expect(page.locator('app-policies-table')).not.toContainText('PL-2026-0001');
  // The blocks are built anew for the new account: the table's search starts over.
  await expect(page.getByLabel('Search policies')).toHaveValue('');
  await expect(page.locator('app-policies-table tbody tr')).toHaveCount(4);
});

test('an unknown account shows the not-found page and keeps its URL', async ({ page }) => {
  await page.goto('/accounts/999');
  await expect(page.getByRole('heading', { name: /not found/i })).toBeVisible();
  await expect(page).toHaveURL(/\/accounts\/999$/);
});

test('an account gone since the list loaded shows the not-found page at its URL', async ({
  page,
}) => {
  await page.goto('/dashboard');
  const accounts = page.locator('app-accounts-table');
  await accounts.getByRole('searchbox', { name: 'Search my accounts' }).fill('Maritime');
  await expect(accounts.locator('tbody tr')).toHaveCount(1);
  // As if someone deleted it meanwhile: the account itself now answers 404.
  await page.route('**/api/accounts/101', (route) => route.fulfill({ status: 404, json: {} }));

  await accounts.getByRole('button', { name: 'Actions for Maritime Logistics Corp' }).click();
  await page.getByRole('menuitem', { name: 'Open account' }).click();
  await expect(page.getByRole('heading', { name: /not found/i })).toBeVisible();
  await expect(page).toHaveURL(/\/accounts\/101$/);
});

test('the policies rows move with the arrow keys', async ({ page }) => {
  await page.goto('/accounts/101');
  const rows = page.locator('app-policies-table tbody tr');
  await expect(rows).toHaveCount(4);

  await rows.first().focus();
  await page.keyboard.press('End');
  await expect(rows.last()).toBeFocused();
  await page.keyboard.press('ArrowUp');
  await expect(rows.nth(2)).toBeFocused();
  // The row's ⋮ is in the tab order only on the active row.
  await page.keyboard.press('Tab');
  await expect(rows.nth(2).getByRole('button', { name: /^Actions for policy/ })).toBeFocused();
});
