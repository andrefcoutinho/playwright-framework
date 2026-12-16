import type { RowDataPacket } from 'mysql2/promise';
import { test, expect } from '../../fixtures/test';
import { users } from '../../data/users';
import type { Order } from '../../models/Order';

interface OrderRow extends RowDataPacket {
  id: number;
  status: string;
  total: string;
  email: string;
}

interface OrderEventRow extends RowDataPacket {
  type: string;
}

test.describe('Base de dados', () => {
  test('a encomenda 1043 existe, com o email do dono', async ({ db }) => {
    const [rows] = await db.query<OrderRow[]>(
      `SELECT o.id, o.status, o.total, u.email
         FROM orders o
         JOIN users u ON u.id = o.user_id
        WHERE o.id = ?`,
      [1043],
    );

    expect(rows).toHaveLength(1);
    expect(rows[0].status).toBe('PAID');
    expect(Number(rows[0].total)).toBe(19.9);
    expect(rows[0].email).toBe('ana@loja.pt');
  });

  test('cancelamento gravado: UI, API e DB concordam', async ({ loginPage, orderDetailPage, ordersApi, db }) => {
    const order = await ordersApi.criar({ productId: 42, quantity: 2 });

    await loginPage.login(users.admin);
    await orderDetailPage.open(order.id);
    await orderDetailPage.cancel();
    await expect(orderDetailPage.status).toHaveText('Cancelada');

    const response = await ordersApi.obter(order.id);
    await expect(response).toBeOK();
    const apiOrder = (await response.json()) as Order;
    expect(apiOrder.status).toBe('CANCELLED');

    const [rows] = await db.query<OrderRow[]>(
      'SELECT o.id, o.status, o.total, u.email FROM orders o JOIN users u ON u.id = o.user_id WHERE o.id = ?',
      [order.id],
    );

    expect(rows).toHaveLength(1);
    expect(rows[0].status).toBe(apiOrder.status);
    expect(Number(rows[0].total)).toBe(apiOrder.total);

    await expect.poll(async () => {
      const [events] = await db.query<OrderEventRow[]>(
        'SELECT type FROM order_events WHERE order_id = ?',
        [order.id],
      );
      return events.map((event) => event.type);
    }).toContain('CANCELLED');

    const deletion = await ordersApi.apagar(order.id);
    await expect(deletion).toBeOK();
  });
});
