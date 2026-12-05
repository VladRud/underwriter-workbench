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
  // Its own policy, made through the API: the test doesn't use up the seed on a reused API.
  const policyNo = freshPolicyNo();
  const created = await page.request.post('/api/policies', {
    headers: { Authorization: 'Bearer e2e' },
    data: { accountId: 109, policyNo, lob: 'Property', status: 'Pending', premium: 1000 },
  });
  expect(created.ok()).toBe(true);

  await page.goto('/accounts/109');
  const table = page.locator('app-policies-table');
  const row = table.locator('tbody tr', { hasText: policyNo });
  await row.getByRole('button', { name: /^Actions for policy/ }).click();
  await page.getByRole('menuitem', { name: 'Delete' }).click();

  await expect(page).toHaveURL(/\/accounts\/109\/policies\/\d+\/delete$/);
  const dialog = page.getByRole('alertdialog', { name: `Delete policy ${policyNo}?` });
  await dialog.getByRole('button', { name: 'Delete' }).click();

  await expect(page).toHaveURL('/accounts/109');
  await expect(table.getByText(policyNo, { exact: true })).toHaveCount(0);
});

test('a failed write rolls back and says so (X-Mock-Fail)', async ({ page }) => {
  // The failing PATCH also waits a little, so the loader shows whatever the API's own delay.
  await page.route('**/api/recommendations/*', async (route) => {
    if (route.request().method() !== 'PATCH') return route.continue();
    await new Promise((resolve) => setTimeout(resolve, 300));
    return route.continue({ headers: { ...route.request().headers(), 'x-mock-fail': '500' } });
  });
  await page.goto('/accounts/111');
  const apply = page.getByRole('button', { name: /^Apply: / }).first();
  await apply.click();
  // The button shows the result at once, with a loader while it saves.
  await expect(page.getByRole('button', { name: /^Applying: / })).toBeVisible();

  await expect(page.getByText('Something went wrong. Try again.')).toBeVisible();
  await expect(page.getByRole('button', { name: /^Applied: / })).toHaveCount(0);
});

test('a reply is sent and marks the message responded', async ({ page }) => {
  await page.goto('/accounts/108');
  // Any message will do: the test checks the request it sends, so a message answered by an earlier run works too.
  const card = page.locator('app-message-card').first();
  await card.getByRole('button', { name: /^Reply to / }).click();
  const box = card.getByLabel('Your reply');
  await expect(box).toBeFocused();
  await box.fill('Thanks, looking into it.');

  const sent = page.waitForRequest(
    (request) => request.method() === 'PATCH' && /\/api\/messages\/\d+$/.test(request.url()),
  );
  await box.press('Control+Enter');
  expect((await sent).postDataJSON()).toMatchObject({ status: 'responded' });
  await expect(card.getByLabel('Your reply')).toHaveCount(0);
  await expect(card).toContainText('Responded');
  await expect(card.getByRole('button', { name: /^Reply to / })).toBeFocused();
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
