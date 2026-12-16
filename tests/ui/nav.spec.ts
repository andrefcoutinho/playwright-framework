import { test, expect } from '../../fixtures/test';

test.use({ storageState: { cookies: [], origins: [] } });

test.describe('Menu de navegação', () => {
  test('o menu leva às encomendas', async ({ loggedInPage, ordersPage }) => {
    await ordersPage.nav.abrir('Encomendas');

    await expect(loggedInPage).toHaveURL('/encomendas');
    await expect(ordersPage.heading).toBeVisible();
  });

  test('sair termina a sessão', async ({ loggedInPage, ordersPage }) => {
    await ordersPage.open();

    await ordersPage.nav.logout();

    await expect(loggedInPage).toHaveURL('/login');
  });
});
