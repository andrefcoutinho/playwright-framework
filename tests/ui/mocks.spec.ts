import { test, expect } from '../../fixtures/test';
import type { Order } from '../../models/Order';

test.describe('Lista de encomendas com respostas simuladas', () => {
  test('lista vazia mostra a mensagem', async ({ page, ordersPage }) => {
    await page.route('**/api/orders', (route) => route.fulfill({ status: 200, json: [] }));

    await ordersPage.open();

    await expect(ordersPage.emptyMessage).toHaveText('Ainda não há encomendas');
    await expect(ordersPage.rows).toHaveCount(0);
  });

  test('erro 500 mostra a mensagem de erro', async ({ page, ordersPage }) => {
    await page.route('**/api/orders', (route) =>
      route.fulfill({ status: 500, json: { error: 'erro interno' } }),
    );

    await ordersPage.open();

    await expect(ordersPage.error).toHaveText('Não foi possível carregar as encomendas');
    await expect(ordersPage.rows).toHaveCount(0);
  });

  test('a UI mostra o estado que a API devolver', async ({ page, ordersPage }) => {
    await page.route('**/api/orders', async (route) => {
      const response = await route.fetch();
      const orders = (await response.json()) as Order[];
      for (const order of orders) {
        order.status = 'CANCELLED';
      }
      await route.fulfill({ response, json: orders });
    });

    await ordersPage.open();

    await expect(ordersPage.status(1043)).toHaveText('Cancelada');
  });
});
