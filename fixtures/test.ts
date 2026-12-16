import { test as base, expect, type APIRequestContext, type Page } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { HomePage } from '../pages/HomePage';
import { OrdersPage } from '../pages/OrdersPage';
import { CheckoutPage } from '../pages/CheckoutPage';
import { OrderDetailPage } from '../pages/OrderDetailPage';
import { users } from '../data/users';
import { env } from '../config/env';
import { OrdersClient } from '../api/OrdersClient';
import type { Pool, ResultSetHeader } from 'mysql2/promise';
import { createPool } from '../db/db';

export interface Customer {
  id: number;
  username: string;
  password: string;
  name: string;
  orderId: number;
}

type Fixtures = {
  loginPage: LoginPage;
  homePage: HomePage;
  ordersPage: OrdersPage;
  checkoutPage: CheckoutPage;
  orderDetailPage: OrderDetailPage;
  loggedInPage: Page;
  api: APIRequestContext;
  ordersApi: OrdersClient;
  customer: Customer;
};

type WorkerFixtures = {
  apiToken: string;
  db: Pool;
  seedDb: Pool;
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
  seedDb: [async ({}, use) => {
    const pool = createPool('dados');
    await use(pool);
    await pool.end();
  }, { scope: 'worker' }],
  customer: async ({ seedDb }, use, testInfo) => {
    const username = `qa_${testInfo.testId}`;
    const password = 'teste123';
    const name = 'Cliente de teste';

    const [user] = await seedDb.execute<ResultSetHeader>(
      'INSERT INTO users (username, password, role, name, email) VALUES (?, ?, ?, ?, ?)',
      [username, password, 'viewer', name, `${username}@exemplo.pt`],
    );
    const id = user.insertId;

    const [order] = await seedDb.execute<ResultSetHeader>(
      'INSERT INTO orders (user_id, product_id, quantity, total, status) VALUES (?, ?, ?, ?, ?)',
      [id, 42, 1, 29.9, 'NEW'],
    );

    await use({ id, username, password, name, orderId: order.insertId });

    await seedDb.execute(
      'DELETE FROM order_events WHERE order_id IN (SELECT id FROM orders WHERE user_id = ?)',
      [id],
    );
    await seedDb.execute('DELETE FROM orders WHERE user_id = ?', [id]);
    await seedDb.execute('DELETE FROM users WHERE id = ?', [id]);
  },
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
