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

test('aceitar o diálogo apaga a encomenda', async ({ page }) => {
  await page.goto('/encomendas');
  const linha = page.getByRole('row').filter({ hasText: 'Encomenda 1042' });
  await expect(linha).toBeVisible();

  const botaoApagar = linha.getByRole('button', { name: 'Apagar' });
  const dialogo = page.waitForEvent('dialog').then(async (dialog) => {
    const mensagem = dialog.message();
    await dialog.accept();
    return mensagem;
  });
  const [mensagem] = await Promise.all([dialogo, botaoApagar.click()]);

  expect(mensagem).toBe('Apagar a encomenda 1042?');
  await expect(linha).toHaveCount(0);
});

test('recusar o diálogo mantém a encomenda', async ({ page }) => {
  await page.goto('/encomendas');
  const linha = page.getByRole('row').filter({ hasText: 'Encomenda 1042' });
  await expect(linha).toBeVisible();

  const dialogo = page.waitForEvent('dialog').then(async (dialog) => {
    const mensagem = dialog.message();
    await dialog.dismiss();
    return mensagem;
  });
  const [mensagem] = await Promise.all([
    dialogo,
    linha.getByRole('button', { name: 'Apagar' }).click(),
  ]);

  expect(mensagem).toBe('Apagar a encomenda 1042?');
  await expect(linha).toBeVisible();
});

test('abrir a fatura num novo separador', async ({ page }) => {
  await page.goto('/encomendas/1043');

  const [fatura] = await Promise.all([
    page.context().waitForEvent('page'),
    page.getByRole('link', { name: 'Ver fatura' }).click(),
  ]);

  await expect(fatura).toHaveTitle(/Fatura 1043/);
  await expect(fatura.getByTestId('total-fatura')).toHaveText('19,90 €');
  await fatura.close();
  await expect(page.getByRole('heading', { name: 'Encomenda 1043' })).toBeVisible();
});
