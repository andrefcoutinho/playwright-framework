// Lab 20 · Teste entregue com três esperas fixas. Copia para tests/ui/esperas.spec.ts
import { test, expect } from '../../fixtures/test';

test('guardar o perfil mostra a confirmação', async ({ page }) => {
  await page.goto('/perfil');
  await page.getByLabel('Idioma').selectOption('en');
  await page.getByRole('button', { name: 'Guardar' }).click();
  await expect(page.getByRole('alert')).toHaveText('Guardado');
});

test('há três notificações', async ({ page }) => {
  await page.goto('/notificacoes');
  const notificacoes = page.getByRole('list', { name: 'Notificações' }).getByRole('listitem');
  await expect(notificacoes).toHaveCount(3);
});

test('a lista de encomendas carrega', async ({ page }) => {
  await page.goto('/encomendas');
  await expect(page.getByRole('row').filter({ hasText: 'Encomenda 1043' })).toBeVisible();
});
