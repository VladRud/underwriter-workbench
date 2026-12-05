import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, test } from '@playwright/test';

/** No violations on the page as it is now. */
async function expectNoAxeViolations(page: Page) {
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations).toEqual([]);
}

// The reviewer's path through both screens, on account 112 (no other spec counts its policies).
// It counts what is there rather than assume the seed: a CI retry runs on the data of the failed try.
test('happy path: find an account, keep the search, add a policy', async ({ page }) => {
  await page.goto('/dashboard');
  const accounts = page.locator('app-accounts-table');
  const search = accounts.getByRole('searchbox', { name: 'Search my accounts' });
  await search.fill('Bright Path');
  await expect(page).toHaveURL(/acc-name_like=Bright(\+|%20)Path/);
  await expect(accounts.locator('tbody tr')).toHaveCount(1);

  await page.reload();
  await expect(search).toHaveValue('Bright Path');
  await expect(accounts.locator('tbody tr')).toHaveCount(1);
  // The other blocks' data too, so axe checks the content, not the skeletons.
  await expect(page).toHaveTitle('Dashboard · Underwriting Workbench');
  await expect(page.getByRole('button', { name: 'Assigned to me (12)' })).toBeVisible();
  await expect(page.getByRole('meter').first()).toBeVisible();
  await expect(page.getByText('Rate hardening in Cyber market')).toBeVisible();
  await expectNoAxeViolations(page);

  await accounts.getByRole('button', { name: 'Actions for Bright Path Education' }).click();
  await page.getByRole('menuitem', { name: 'Open account' }).click();
  await expect(page).toHaveURL('/accounts/112');

  const table = page.locator('app-policies-table');
  await expect(table.locator('tfoot')).toContainText('TOTAL (');
  const count = Number(
    /TOTAL \((\d+)\)/.exec((await table.locator('tfoot').textContent()) ?? '')?.[1],
  );
  await expectNoAxeViolations(page);

  await table.getByRole('link', { name: '+ Add policy' }).click();
  await expect(page).toHaveURL('/accounts/112/policies/new');
  const dialog = page.getByRole('dialog', { name: 'Add policy' });
  await dialog.getByLabel('Policy number').fill('PL-2026-0001');
  await dialog.getByLabel('Line').selectOption('Property');
  await dialog.getByLabel('Status').selectOption('Active');
  await dialog.getByLabel('Effective date').fill('2026-07-01');
  await dialog.getByLabel('Expiration date').fill('2027-07-01');
  await dialog.getByLabel('Renewal premium, $').fill('50000');
  await dialog.getByLabel('Expiring premium, $').fill('45000');
  await expect(dialog.getByText('This policy number is already in use.')).toBeVisible();
  // Save on an invalid form keeps the dialog open with the error.
  await dialog.getByRole('button', { name: 'Save' }).click();
  await expect(dialog.getByText('This policy number is already in use.')).toBeVisible();
  const axe = await new AxeBuilder({ page }).include('[role=dialog]').analyze();
  expect(axe.violations).toEqual([]);

  const policyNo = `PL-2026-${10_000_000 + Math.floor(Math.random() * 90_000_000)}`;
  await dialog.getByLabel('Policy number').fill(policyNo);
  await dialog.getByRole('button', { name: 'Save' }).click();

  await expect(page).toHaveURL('/accounts/112');
  const row = table.locator('tbody tr', { hasText: policyNo });
  await expect(row).toBeVisible();
  await expect(table.locator('tfoot')).toContainText(`TOTAL (${count + 1})`);
  // Saved once the row stops being pending; a reload before that would cancel the request.
  await expect(row).not.toHaveAttribute('aria-busy');
  await page.reload();
  await expect(row).toBeVisible();
});
