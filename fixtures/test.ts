import { test as base, expect, type APIRequestContext, type Page } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { HomePage } from '../pages/HomePage';
import { OrdersPage } from '../pages/OrdersPage';
import { CheckoutPage } from '../pages/CheckoutPage';
import { OrderDetailPage } from '../pages/OrderDetailPage';
import { users } from '../data/users';
import { env } from '../config/env';
import { OrdersClient } from '../api/OrdersClient';
import type { Pool } from 'mysql2/promise';
import { createPool } from '../db/db';

type Fixtures = {
  loginPage: LoginPage;
  homePage: HomePage;
  ordersPage: OrdersPage;
  checkoutPage: CheckoutPage;
  orderDetailPage: OrderDetailPage;
  loggedInPage: Page;
  api: APIRequestContext;
  ordersApi: OrdersClient;
};

type WorkerFixtures = {
  apiToken: string;
  db: Pool;
};

export const test = base.extend<Fixtures, WorkerFixtures>({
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
  apiToken: [async ({ playwright }, use) => {
    const anonymousApi = await playwright.request.newContext({ baseURL: env.baseUrl });
    let token: string;
    try {
      const login = await anonymousApi.post('/api/login', {
        data: {
          username: users.admin.username,
          password: users.admin.password,
        },
      });
      if (!login.ok()) {
        throw new Error(`API login falhou: ${login.status()} ${await login.text()}`);
      }

      const body: unknown = await login.json();
      if (typeof body !== 'object' || body === null || !('token' in body) || typeof body.token !== 'string') {
        throw new Error('API login não devolveu um token válido.');
      }

      token = body.token;
    } finally {
      await anonymousApi.dispose();
    }
    await use(token);
  }, { scope: 'worker' }],
  db: [async ({}, use) => {
    const pool = createPool();
    try {
      await use(pool);
    } finally {
      await pool.end();
    }
  }, { scope: 'worker' }],
  api: async ({ playwright, apiToken }, use) => {
    const api = await playwright.request.newContext({
      baseURL: env.baseUrl,
      extraHTTPHeaders: { Authorization: `Bearer ${apiToken}` },
    });
    try {
      await use(api);
    } finally {
      await api.dispose();
    }
  },
  ordersApi: async ({ api }, use) => {
    await use(new OrdersClient(api));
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
