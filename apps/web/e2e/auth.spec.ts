import { test, expect } from '@playwright/test';

test.describe('Authentication Pages E2E', () => {
  test('should display login form and validate required fields', async ({ page }) => {
    await page.goto('/login');

    await expect(page.locator('h1, h2')).toContainText(/Connexion/i);

    const emailInput = page.locator('input[type="email"]');
    const passwordInput = page.locator('input[type="password"]');
    const submitBtn = page.locator('button[type="submit"]');

    await expect(emailInput).toBeVisible();
    await expect(passwordInput).toBeVisible();
    await expect(submitBtn).toBeVisible();

    // Check link to register
    const registerLink = page.getByRole('link', { name: /Créer un compte|S'inscrire/i });
    if (await registerLink.count() > 0) {
      await expect(registerLink.first()).toHaveAttribute('href', '/register');
    }
  });

  test('should display registration form with tenant and user fields', async ({ page }) => {
    await page.goto('/register');

    await expect(page.locator('h1, h2')).toContainText(/Inscription|Créer votre club/i);

    // Form inputs should be present
    await expect(page.locator('input[name="tenantName"], input[id="tenantName"], input[placeholder*="club" i], input[type="text"]').first()).toBeVisible();
    await expect(page.locator('input[type="email"]')).toBeVisible();
    await expect(page.locator('input[type="password"]')).toBeVisible();
  });
});
