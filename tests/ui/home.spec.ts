import { test, expect } from '@playwright/test';

test.use({ storageState: { cookies: [], origins: [] } });

test.describe('Página inicial', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('mostra o título da loja', async ({ page }) => {
    await expect(page).toHaveTitle('Bem-vindo · Loja QA');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Bem-vindo à Loja QA');
  });

  test('o link Ajuda do menu abre a página de ajuda', async ({ page }) => {
    await page.getByRole('link', { name: 'Ajuda' }).click();
    await expect(page).toHaveURL('/ajuda');
    await expect(page.getByRole('heading', { name: 'Ajuda' })).toBeVisible();
  });
});
