import { test, expect } from '../../fixtures/test';

test.describe('API de encomendas', () => {
  test('cria e consulta uma encomenda', async ({ ordersApi }) => {
    const order = await ordersApi.criar({ productId: 42, quantity: 2 });
    expect(order).toMatchObject({
      productId: 42,
      quantity: 2,
      status: 'NEW',
      total: 59.8,
    });

    const response = await ordersApi.obter(order.id);
    await expect(response).toBeOK();
    expect(await response.json()).toEqual(order);

    const deletion = await ordersApi.apagar(order.id);
    expect(deletion.status()).toBe(204);

    const missingOrder = await ordersApi.obter(order.id);
    expect(missingOrder.status()).toBe(404);
  });
});
