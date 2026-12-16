import type { RowDataPacket } from 'mysql2/promise';
import { test, expect } from '../../fixtures/test';

test.use({ storageState: { cookies: [], origins: [] } });

test.describe('Cliente semeado por SQL', () => {
  test('o cliente vê só as suas encomendas', async ({ customer, loginPage, homePage, ordersPage }) => {
    await loginPage.login(customer);
    await expect(homePage.greeting).toHaveText(`Olá, ${customer.name}`);
    await ordersPage.open();

    await expect(ordersPage.rows).toHaveCount(1);
    await expect(ordersPage.row(customer.orderId)).toContainText('Caneca Playwright');
    await expect(ordersPage.row(customer.orderId)).toContainText('29,90 €');
  });

  test('o cliente existe na base de dados durante o teste', async ({ customer, db }) => {
    const [rows] = await db.query<RowDataPacket[]>(
      'SELECT username, role FROM users WHERE id = ?',
      [customer.id],
    );
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ username: customer.username, role: 'viewer' });
  });
});
