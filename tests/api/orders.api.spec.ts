import { test, expect } from '../../fixtures/test';
import { users } from '../../data/users';

test.describe('API de encomendas', () => {
  test.beforeEach(async ({ request }) => {
    const resetResponse = await request.post('/api/reset');
    await expect(resetResponse).toBeOK();
  });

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

  test('sem token a API responde 401', async ({ request }) => {
    const response = await request.get('/api/orders');

    expect(response.status()).toBe(401);
    expect(await response.json()).toEqual({ error: 'Autenticação necessária' });
  });

  test('com token no cabeçalho Authorization responde 200', async ({ request }) => {
    const login = await request.post('/api/login', {
      data: {
        username: users.admin.username,
        password: users.admin.password,
      },
    });
    expect(login.status()).toBe(200);

    const { token } = (await login.json()) as { token: string };
    expect(token).toHaveLength(32);
    expect(token).toMatch(/^[a-f0-9]{32}$/);

    const response = await request.get('/api/orders', {
      headers: { Authorization: `Bearer ${token}` },
    });
    expect(response.status()).toBe(200);
  });

  test('credenciais erradas no login respondem 401', async ({ request }) => {
    const response = await request.post('/api/login', {
      data: {
        username: users.admin.username,
        password: 'errada',
      },
    });

    expect(response.status()).toBe(401);
    expect(await response.json()).toEqual({ error: 'Credenciais inválidas' });
  });

  test('um id inexistente responde 404 com mensagem', async ({ ordersApi }) => {
    const response = await ordersApi.obter(999999);

    expect(response.status()).toBe(404);
    expect(await response.json()).toEqual({ error: 'encomenda 999999 não encontrada' });
  });

  test('a encomenda de outro utilizador responde 404', async ({ ordersApi }) => {
    const response = await ordersApi.obter(1044);

    expect(response.status()).toBe(404);
    expect(await response.json()).toEqual({ error: 'encomenda 1044 não encontrada' });
  });
});
