import { test as base, expect, type Page } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { HomePage } from '../pages/HomePage';
import { OrdersPage } from '../pages/OrdersPage';
import { users } from '../data/users';

type Fixtures = {
  loginPage: LoginPage;
  homePage: HomePage;
  ordersPage: OrdersPage;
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
  loggedInPage: async ({ page, loginPage, homePage }, use) => {
    await loginPage.login(users.admin);
    await expect(homePage.greeting).toHaveText(`Olá, ${users.admin.name}`);

    await use(page);

    const response = await page.request.post('/logout');
    await expect(response).toBeOK();
  },
});

export { expect } from '@playwright/test';
