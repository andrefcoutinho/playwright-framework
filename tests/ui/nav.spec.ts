import { test, expect } from '../../fixtures/test';
import { OrdersPage } from '../../pages/OrdersPage';

test.describe('Menu de navegação', () => {
  test('o menu leva às encomendas', async ({ loggedInPage }) => {
    const ordersPage = new OrdersPage(loggedInPage);

    await ordersPage.nav.abrir('Encomendas');

    await expect(ordersPage.heading).toBeVisible();
  });

  test('sair termina a sessão', async ({ loggedInPage }) => {
    const ordersPage = new OrdersPage(loggedInPage);
    await ordersPage.open();

    await ordersPage.nav.logout();

    await expect(loggedInPage).toHaveURL('/login');
  });
});
