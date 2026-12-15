// Lab 20 · Teste entregue com três esperas fixas. Copia para tests/ui/esperas.spec.ts
import { test, expect } from '../../fixtures/test';

test('guardar o perfil mostra a confirmação', async ({ loggedInPage }) => {
  await loggedInPage.goto('/perfil');
  await loggedInPage.getByLabel('Idioma').selectOption('en');
  await loggedInPage.getByRole('button', { name: 'Guardar' }).click();
  await expect(loggedInPage.getByRole('alert')).toHaveText('Guardado');
});

test('há três notificações', async ({ loggedInPage }) => {
  await loggedInPage.goto('/notificacoes');
  const notificacoes = loggedInPage.getByRole('list', { name: 'Notificações' }).getByRole('listitem');
  await expect(notificacoes).toHaveCount(3);
});

test('a lista de encomendas carrega', async ({ loggedInPage }) => {
  await loggedInPage.goto('/encomendas');
  await expect(loggedInPage.getByRole('row').filter({ hasText: 'Encomenda 1043' })).toBeVisible();
});
