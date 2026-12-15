import { test as base, expect, type Page } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { HomePage } from '../pages/HomePage';
import { OrdersPage } from '../pages/OrdersPage';
import { CheckoutPage } from '../pages/CheckoutPage';
import { OrderDetailPage } from '../pages/OrderDetailPage';
import { users } from '../data/users';

type Fixtures = {
  loginPage: LoginPage;
  homePage: HomePage;
  ordersPage: OrdersPage;
  checkoutPage: CheckoutPage;
  orderDetailPage: OrderDetailPage;
  loggedInPage: Page;
};

export const test = base.extend<Fixtures>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  homePage: async ({ page }, use) => {
    await use(new HomePage(page));
  },
  ordersPage: async ({ page }, use) => {
    await use(new OrdersPage(page));
  },
  checkoutPage: async ({ page }, use) => {
    await use(new CheckoutPage(page));
  },
  orderDetailPage: async ({ page }, use) => {
    await use(new OrderDetailPage(page));
  },
  loggedInPage: async ({ page, loginPage, homePage }, use) => {
    await loginPage.login(users.admin);
    await expect(homePage.greeting).toHaveText(`Olá, ${users.admin.name}`);

    await use(page);

    const response = await page.request.post('/logout');
    await expect(response).toBeOK();
  },
});

export { expect } from '@playwright/test';
