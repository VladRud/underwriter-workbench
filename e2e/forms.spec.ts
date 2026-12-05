import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, test } from '@playwright/test';

// The writes go to accounts no other spec counts on (101 is checked to the row elsewhere).

/** A policy number no run has used yet, so the test passes on a reused API too. */
const freshPolicyNo = () => `PL-2026-${String(Date.now()).slice(-8)}`;

async function fillPolicy(page: Page, policyNo: string) {
  const dialog = page.getByRole('dialog', { name: 'Add policy' });
  await dialog.getByLabel('Policy number').fill(policyNo);
  await dialog.getByLabel('Line').selectOption('Property');
  await dialog.getByLabel('Status').selectOption('Active');
  await dialog.getByLabel('Effective date').fill('2026-07-01');
  await dialog.getByLabel('Expiration date').fill('2027-07-01');
  await dialog.getByLabel('Renewal premium, $').fill('50000');
  await dialog.getByLabel('Expiring premium, $').fill('45000');
  return dialog;
}

test('adds a policy: a taken number is refused inline, a free one saves into the table', async ({
  page,
}) => {
  await page.goto('/accounts/112');
  const table = page.locator('app-policies-table');
  // Counted, not assumed: a reused local API keeps the policies of earlier runs.
  await expect(table.locator('tfoot')).toContainText('TOTAL (');
  const count = Number(
    /TOTAL \((\d+)\)/.exec((await table.locator('tfoot').textContent()) ?? '')?.[1],
  );

  await table.getByRole('link', { name: '+ Add policy' }).click();
  await expect(page).toHaveURL('/accounts/112/policies/new');
  const dialog = await fillPolicy(page, 'PL-2026-0001');
  await expect(dialog.getByText('This policy number is already in use.')).toBeVisible();
  // An invalid form keeps Save: the click keeps the dialog open with the error.
  await dialog.getByRole('button', { name: 'Save' }).click();
  await expect(dialog.getByText('This policy number is already in use.')).toBeVisible();
  await expect(page).toHaveURL('/accounts/112/policies/new');
  const axe = await new AxeBuilder({ page }).include('[role=dialog]').analyze();
  expect(axe.violations).toEqual([]);

  const policyNo = freshPolicyNo();
  await dialog.getByLabel('Policy number').fill(policyNo);
  await dialog.getByRole('button', { name: 'Save' }).click();

  await expect(page).toHaveURL('/accounts/112');
  await expect(table.getByText(policyNo, { exact: true })).toBeVisible();
  await expect(table.locator('tfoot')).toContainText(`TOTAL (${count + 1})`);
  // Saved once the row stops being pending; a reload before that would cancel the request.
  await expect(table.locator('tr', { hasText: policyNo })).not.toHaveAttribute('aria-busy');
  await page.reload();
  await expect(table.getByText(policyNo, { exact: true })).toBeVisible();
});

test('deletes a policy through its confirmation route', async ({ page }) => {
  await page.goto('/accounts/109');
  const table = page.locator('app-policies-table');
  const row = table.locator('tbody tr[data-policy-id]').first();
  const policyNo = (await row.locator('.meta-text').textContent())!.trim();
  await row.getByRole('button', { name: /^Actions for policy/ }).click();
  await page.getByRole('menuitem', { name: 'Delete' }).click();

  await expect(page).toHaveURL(/\/accounts\/109\/policies\/\d+\/delete$/);
  const dialog = page.getByRole('alertdialog', { name: `Delete policy ${policyNo}?` });
  await dialog.getByRole('button', { name: 'Delete' }).click();

  await expect(page).toHaveURL('/accounts/109');
  await expect(table.getByText(policyNo, { exact: true })).toHaveCount(0);
});

test('a failed write rolls back and says so (X-Mock-Fail)', async ({ page }) => {
  await page.route('**/api/recommendations/*', (route) =>
    route.request().method() === 'PATCH'
      ? route.continue({ headers: { ...route.request().headers(), 'x-mock-fail': '500' } })
      : route.continue(),
  );
  await page.goto('/accounts/111');
  const apply = page.getByRole('button', { name: /^Apply: / }).first();
  await apply.click();
  // The button shows the result at once, with a loader while it saves.
  await expect(page.getByRole('button', { name: /^Applying: / })).toBeVisible();

  await expect(page.getByText('Something went wrong. Try again.')).toBeVisible();
  await expect(page.getByRole('button', { name: /^Applied: / })).toHaveCount(0);
});

test('a reply marks the message responded', async ({ page }) => {
  await page.goto('/accounts/108');
  const subject = await page
    .locator('app-message-card')
    .filter({ hasText: 'NEW' })
    .first()
    .getByRole('heading')
    .textContent();
  // Found by its subject: once answered it no longer says NEW.
  const card = page
    .locator('app-message-card')
    .filter({ hasText: subject!.replace('NEW', '').trim() });
  await card.getByRole('button', { name: /^Reply to / }).click();
  const box = card.getByLabel('Your reply');
  await expect(box).toBeFocused();
  await box.fill('Thanks, looking into it.');
  await box.press('Control+Enter');
  await expect(card.getByLabel('Your reply')).toHaveCount(0);
  await expect(card).toContainText('Responded');
});

test('a viewer sees write actions off and lands on /forbidden at the policy form', async ({
  page,
}) => {
  await page.goto('/accounts/110');
  await page.getByRole('button', { name: /Account menu/ }).click();
  await page.getByRole('menuitemradio', { name: 'Viewer' }).click();

  await expect(page.getByRole('button', { name: /^Reply to / }).first()).toBeDisabled();
  await page.getByRole('link', { name: '+ Add policy' }).click();
  await expect(page).toHaveURL('/forbidden');
});

test('New account opens over the dashboard and keeps its filters in the URL', async ({ page }) => {
  await page.goto('/dashboard?acc-status=Active');
  await page.getByRole('link', { name: '+ New' }).click();
  await expect(page).toHaveURL('/dashboard/new-account?acc-status=Active');

  const dialog = page.getByRole('dialog', { name: 'New account' });
  await dialog.getByLabel('Renewal date').fill('2020-01-01');
  await dialog.getByLabel('Renewal date').blur();
  await expect(dialog.getByText('The renewal date must be in the future.')).toBeVisible();

  await page.keyboard.press('Escape');
  await expect(page).toHaveURL('/dashboard?acc-status=Active');
});

test('My accounts groups by status, kept in the URL', async ({ page }) => {
  await page.goto('/dashboard');
  const table = page.locator('app-accounts-table');
  await table.getByRole('button', { name: 'Group' }).click();
  await page.getByRole('menuitemradio', { name: 'Status' }).click();
  await expect(page).toHaveURL(/acc-group=status/);
  await expect(table.getByRole('rowheader', { name: 'Active' })).toBeVisible();
});
