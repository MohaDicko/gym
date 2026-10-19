import { test, expect } from '@playwright/test';

test.describe('Landing Page', () => {
  test('should display the hero section and features correctly', async ({ page }) => {
    await page.goto('/');

    // Check title
    await expect(page).toHaveTitle(/Gyme SAAS/i);

    // Check main title in hero
    const heading = page.locator('h1');
    await expect(heading).toContainText(/Le logiciel tout-en-un pour/i);

    // Check CTA links
    const clientLink = page.getByRole('link', { name: /Espace Client/i });
    await expect(clientLink).toBeVisible();
    await expect(clientLink).toHaveAttribute('href', '/login');

    const trialLink = page.getByRole('link', { name: /Essai Gratuit/i }).first();
    await expect(trialLink).toBeVisible();
    await expect(trialLink).toHaveAttribute('href', '/register');
  });

  test('should show features and pricing plans', async ({ page }) => {
    await page.goto('/');

    // Check features
    await expect(page.getByText('Gestion Multi-Clubs')).toBeVisible();
    await expect(page.getByText('Fichier Membres CRM')).toBeVisible();
    await expect(page.getByText('Planning & Réservations')).toBeVisible();

    // Check pricing plans
    await expect(page.getByText(/Formule BASIC/i).or(page.getByText(/BASIC/i))).toBeVisible();
    await expect(page.getByText(/PREMIUM/i)).toBeVisible();
    await expect(page.getByText(/VIP/i)).toBeVisible();
  });
});
