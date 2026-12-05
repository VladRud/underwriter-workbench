import { expect, type Page, test } from '@playwright/test';

// The writes go to accounts no other spec counts on (101 is checked to the row elsewhere).

/** An 8-digit policy number the seed doesn't have; random, as tests run in parallel. */
const freshPolicyNo = () => `PL-2026-${10_000_000 + Math.floor(Math.random() * 90_000_000)}`;

/** A policy of its own on the account, made through the API. */
async function createPolicy(page: Page, accountId: number) {
  const policyNo = freshPolicyNo();
  const created = await page.request.post('/api/policies', {
    headers: { Authorization: 'Bearer e2e' },
    data: {
      accountId,
      policyNo,
      lob: 'Property',
      status: 'Pending',
      effective: null,
      expiration: null,
      expiringTech: 0,
      expiringPremium: 0,
      renewalToTech: 0,
      renewalTech: 0,
      premium: 1000,
      lossRatio: null,
    },
  });
  expect(created.ok()).toBe(true);
  return policyNo;
}

test('edits a policy through its route and keeps the change', async ({ page }) => {
  const policyNo = await createPolicy(page, 107);
  await page.goto('/accounts/107');
  const table = page.locator('app-policies-table');
  const row = table.locator('tbody tr', { hasText: policyNo });
  await row.getByRole('button', { name: `Actions for policy ${policyNo}` }).click();
  await page.getByRole('menuitem', { name: 'Edit' }).click();

  await expect(page).toHaveURL(/\/accounts\/107\/policies\/\d+\/edit$/);
  const dialog = page.getByRole('dialog', { name: 'Edit policy' });
  await expect(dialog.getByLabel('Policy number')).toHaveValue(policyNo);
  await dialog.getByLabel('Renewal premium, $').fill('77777');
  await dialog.getByRole('button', { name: 'Save' }).click();

  await expect(page).toHaveURL('/accounts/107');
  await expect(row).toContainText('$77,777');
  await expect(row).not.toHaveAttribute('aria-busy');
  await page.reload();
  await expect(row).toContainText('$77,777');
});

test('deletes a policy through its confirmation route', async ({ page }) => {
  const policyNo = await createPolicy(page, 109);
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
  // Gone on the server too, not only from the list.
  await page.reload();
  await expect(table.locator('tbody tr').first()).toBeVisible();
  await expect(table.getByText(policyNo, { exact: true })).toHaveCount(0);
});

test('a failed write rolls back and says so (X-Mock-Fail)', async ({ page }) => {
  // The failing PATCH is held until the loader has been seen.
  let release!: () => void;
  const held = new Promise<void>((resolve) => (release = resolve));
  await page.route('**/api/recommendations/*', async (route) => {
    if (route.request().method() !== 'PATCH') return route.continue();
    await held;
    return route.continue({ headers: { ...route.request().headers(), 'x-mock-fail': '500' } });
  });
  await page.goto('/accounts/111');
  const apply = page.getByRole('button', { name: /^Apply: / }).first();
  await apply.click();
  // The button shows the result at once, with a loader while it saves.
  await expect(page.getByRole('button', { name: /^Applying: / })).toBeVisible();
  release();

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

test('creates an account, lists it and links to it', async ({ page }) => {
  // A name no earlier try has used, so a CI retry finds just this one.
  const name = `Lighthouse ${Math.floor(Math.random() * 1_000_000)}`;
  await page.goto(`/dashboard?acc-name_like=${encodeURIComponent(name)}`);
  const rows = page.locator('app-accounts-table tbody tr');
  await expect(page.locator('app-accounts-table')).toContainText('match the filters');
  await page.getByRole('link', { name: '+ New' }).click();

  const dialog = page.getByRole('dialog', { name: 'New account' });
  await dialog.getByLabel('Name').fill(name);
  await dialog.getByLabel('Segment').selectOption({ index: 1 });
  await dialog.getByLabel('Line').selectOption({ index: 1 });
  await dialog.getByLabel('Broker').selectOption({ index: 1 });
  await dialog.getByLabel('Renewal date').fill('2030-01-01');
  await dialog.getByLabel('Premium, $').fill('120000');
  await dialog.getByRole('button', { name: 'Create' }).click();

  await expect(page).toHaveURL(/\/dashboard\?acc-name_like=/);
  await expect(rows).toHaveCount(1);
  await expect(rows.first()).toContainText(name);
  await page.getByRole('button', { name: 'Open' }).click();
  await expect(page).toHaveURL(/\/accounts\/\d+$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(name);
});

test('My accounts groups by status, kept in the URL', async ({ page }) => {
  await page.goto('/dashboard');
  const table = page.locator('app-accounts-table');
  await table.getByRole('button', { name: 'Group', exact: true }).click();
  await page.getByRole('menuitemradio', { name: 'Status' }).click();
  await expect(page).toHaveURL(/acc-group=status/);
  await expect(table.getByRole('rowheader', { name: 'Active' })).toBeVisible();
});
