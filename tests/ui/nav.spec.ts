import { test, expect } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';
import { OrdersPage } from '../../pages/OrdersPage';

test.describe('Menu de navegação', () => {
  test('o menu leva às encomendas', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const ordersPage = new OrdersPage(page);
    await loginPage.login('ana', 's3cret');

    await loginPage.nav.abrir('Encomendas');

    await expect(ordersPage.heading).toBeVisible();
  });

  test('sair termina a sessão', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const ordersPage = new OrdersPage(page);
    await loginPage.login('ana', 's3cret');
    await ordersPage.open();

    await ordersPage.nav.logout();

    await expect(page).toHaveURL('/login');
  });
});
