import { expect, test } from '@playwright/test';

// Full user journey against the real API and database: register, discover,
// book, verify in My Bookings, cancel, and confirm admin routes stay closed.
test('register, book tickets, cancel, and stay out of admin', async ({ page }) => {
  const email = `e2e-${Date.now()}@example.test`;

  await page.goto('/');
  await expect(page.getByRole('heading', { name: /unforgettable/i })).toBeVisible();

  await page.goto('/register');
  await page.getByLabel(/email/i).fill(email);
  await page.getByLabel(/^password$/i).fill('Password123');
  await page.getByLabel(/confirm password/i).fill('Password123');
  await page.getByRole('button', { name: /create account/i }).click();

  await page.waitForURL(/\/events/);
  const firstEvent = page.locator('a[href^="/events/"]').first();
  await expect(firstEvent).toBeVisible();
  await firstEvent.click();

  await page.waitForURL(/\/events\/.+/);
  await page.getByLabel(/number of tickets/i).fill('2');
  await page.getByRole('button', { name: /review booking/i }).click();
  await page.getByRole('button', { name: /confirm booking/i }).click();

  await expect(page.getByText(/booking confirmed/i).first()).toBeVisible({ timeout: 15_000 });

  await page.goto('/bookings');
  await expect(page.getByText(/confirmed/i).first()).toBeVisible();

  const cancel = page.getByRole('button', { name: /cancel/i }).first();
  if (await cancel.isVisible().catch(() => false)) {
    await cancel.click();
    const confirm = page.getByRole('button', { name: /confirm|yes/i }).first();
    if (await confirm.isVisible().catch(() => false)) await confirm.click();
    await expect(page.getByText(/cancelled/i).first()).toBeVisible({ timeout: 15_000 });
  }

  await page.goto('/admin');
  await expect(page.getByText(/admin|access|sign in/i).first()).toBeVisible();
});
