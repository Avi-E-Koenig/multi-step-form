import { expect, test } from '@playwright/test';

test('the form loads', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('main')).toBeVisible();
});
