import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Utilizador').fill('ana');
  await page.getByLabel('Palavra-passe').fill('s3cret');
  await page.getByRole('button', { name: 'Entrar' }).click();
  await expect(page.getByRole('heading', { name: 'Olá, Ana' })).toBeVisible();
});

test('a encomenda 1043 está paga', async ({ page }) => {
  await page.getByRole('menuitem', { name: 'Encomendas' }).click();

  const linha = page.getByRole('row').filter({ hasText: 'Encomenda 1043' });
  await expect(linha.getByRole('cell').nth(4)).toHaveText('Paga');
});
