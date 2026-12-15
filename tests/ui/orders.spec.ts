import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page, request }) => {
  const resetResponse = await request.post('/api/reset');
  await expect(resetResponse).toBeOK();

  await page.goto('/login');
  await page.getByLabel('Utilizador').fill('ana');
  await page.getByLabel('Palavra-passe').fill('s3cret');
  await page.getByRole('button', { name: 'Entrar' }).click();
  await expect(page.getByRole('heading', { name: 'Olá, Ana' })).toBeVisible();
});

test('a encomenda 1043 está paga', async ({ page }) => {
  await page.getByRole('menuitem', { name: 'Encomendas' }).click();

  const linha = page.getByRole('row').filter({ hasText: 'Encomenda 1043' });
  // Frágil: depende do estado continuar na quinta coluna.
  // await expect(linha.getByRole('cell').nth(4)).toHaveText('Paga');
  await expect(linha.getByRole('cell', { name: 'Paga', exact: true })).toHaveText('Paga');
});

test('a linha mostra produto, quantidade e total', async ({ page }) => {
  await page.goto('/encomendas');

  const linha = page.getByRole('row').filter({ hasText: 'Encomenda 1043' });
  await expect(linha.getByRole('cell')).toHaveText([
    'Encomenda 1043',
    'T-shirt TypeScript',
    '1',
    '19,90 €',
    'Paga',
    'Apagar',
  ]);
});

test('cancelar atua só na linha da encomenda 1045', async ({ page }) => {
  await page.goto('/encomendas');

  const linha = page.getByRole('row').filter({ hasText: 'Encomenda 1045' });
  await linha.getByRole('button', { name: 'Cancelar' }).click();

  await expect(linha.getByRole('cell').nth(4)).toHaveText('Cancelada');
  await expect(page.getByRole('row').filter({ hasText: 'Cancelada' })).toHaveCount(1);
});
