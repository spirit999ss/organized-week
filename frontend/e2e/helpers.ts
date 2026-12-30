import type { Page } from '@playwright/test';

export const E2E_EMAIL = 'e2e-user@organized-week.test';
export const E2E_PASSWORD = 'E2eTestPass1!';

export async function loginAsE2E(page: Page): Promise<void> {
  await page.goto('/en/auth/login');
  await page.getByLabel(/email/i).fill(E2E_EMAIL);
  await page.getByLabel(/password/i).fill(E2E_PASSWORD);
  await page.getByRole('button', { name: /sign in/i }).click();
  await page.waitForURL((url) => url.pathname === '/en', { timeout: 15_000 });
}

export async function logout(page: Page): Promise<void> {
  await page.getByRole('button', { name: /logout/i }).click();
  await page.waitForURL(/\/auth\/login/, { timeout: 10_000 });
}

let counter = 0;
export function unique(prefix: string): string {
  counter++;
  return `${prefix}-${Date.now()}-${counter}-${Math.random().toString(36).slice(2, 6)}`;
}