import { test, expect } from '@playwright/test';

test.describe('Registo', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/registo');
  });

  test('preencher o formulário completo', async ({ page }) => {
    await page.getByLabel('Nome').fill('Ana Silva');
    await page.getByLabel('Email').fill('ana.silva@exemplo.pt');
    await page.getByLabel('País').selectOption('PT');
    await page.getByLabel('Cartão').check();
    await page.getByLabel('Aceito os termos').check();
    await page.getByLabel('Anexo').setInputFiles('data/comprovativo.pdf');

    await page.getByRole('button', { name: 'Registar' }).click();

    await expect(page.getByRole('alert')).toHaveText('Registo concluído para Ana Silva');
    await expect(page.getByRole('list', { name: 'Resumo do registo' }).getByRole('listitem'))
      .toHaveText(['País: Portugal', 'Pagamento: Cartão', 'Anexo: comprovativo.pdf']);
  });

  test('sem aceitar os termos o registo é recusado', async ({ page }) => {
    await page.getByLabel('Nome').fill('Rui Costa');
    await page.getByLabel('Email').fill('rui.costa@exemplo.pt');
    await page.getByLabel('País').selectOption({ label: 'Espanha' });
    await page.getByLabel('MB Way').check();
    await page.getByRole('button', { name: 'Registar' }).click();

    await expect(page.getByRole('alert')).toHaveText('Tem de aceitar os termos');
  });
});
