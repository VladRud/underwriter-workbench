import { expect, test } from '@playwright/test';

test('the work-queue tab is kept in the URL and the row menu opens the account', async ({
  page,
}) => {
  await page.goto('/dashboard');
  const queue = page.locator('app-work-queue');

  await page.getByRole('tab', { name: 'Referrals (3)' }).click();
  await expect(page).toHaveURL(/\?wq=referrals$/);
  await expect(queue.locator('tbody tr')).toHaveCount(3);

  await page.reload();
  await expect(page.getByRole('tab', { name: 'Referrals (3)' })).toHaveAttribute(
    'aria-selected',
    'true',
  );
  await expect(queue.locator('tbody tr')).toHaveCount(3);

  await page.getByRole('tab', { name: 'Assigned to me (12)' }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
  await expect(queue.locator('tbody tr')).toHaveCount(15);

  await page.getByRole('button', { name: 'Actions for Maritime Logistics Corp' }).click();
  await page.getByRole('menuitem', { name: 'Open account' }).click();
  await expect(page).toHaveURL(/\/accounts\/101$/);
});
