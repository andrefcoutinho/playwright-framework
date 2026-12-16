import { test, expect } from '../../fixtures/test';
import { users } from '../../data/users';
import type { Order } from '../../models/Order';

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

  test.describe('sem sessão', () => {
    test.use({ storageState: { cookies: [], origins: [] } });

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

  test('POST cria com 201, corpo tipado e cabeçalho Location', async ({ api, ordersApi }) => {
    const response = await api.post('/api/orders', {
      data: { productId: 7, quantity: 3 },
    });
    expect(response.status()).toBe(201);

    const order = (await response.json()) as Order;
    expect(order).toMatchObject({
      productId: 7,
      quantity: 3,
      status: 'NEW',
      total: 59.7,
    });
    expect(response.headers().location).toBe(`/api/orders/${order.id}`);

    const deletion = await ordersApi.apagar(order.id);
    expect(deletion.status()).toBe(204);
  });

  test('PATCH altera o estado e o GET confirma', async ({ ordersApi }) => {
    const order = await ordersApi.criar({ productId: 42, quantity: 2 });

    const patch = await ordersApi.alterar(order.id, { status: 'PAID' });
    expect(patch.status()).toBe(200);

    const response = await ordersApi.obter(order.id);
    await expect(response).toBeOK();
    const updatedOrder = (await response.json()) as Order;
    expect(updatedOrder.status).toBe('PAID');

    const deletion = await ordersApi.apagar(order.id);
    expect(deletion.status()).toBe(204);
  });

  test('payload inválido responde 400', async ({ api }) => {
    const response = await api.post('/api/orders', {
      data: { productId: 42, quantity: 0 },
    });

    expect(response.status()).toBe(400);
    expect(await response.json()).toEqual({
      error: 'quantity tem de ser um inteiro entre 1 e 99',
    });
  });

  test('cancelar duas vezes responde 409', async ({ ordersApi }) => {
    const order = await ordersApi.criar({ productId: 42, quantity: 1 });

    const firstCancel = await ordersApi.cancelar(order.id);
    expect(firstCancel.status()).toBe(200);

    const secondCancel = await ordersApi.cancelar(order.id);
    expect(secondCancel.status()).toBe(409);

    const deletion = await ordersApi.apagar(order.id);
    expect(deletion.status()).toBe(204);
  });

  test('contrato: a forma de cada encomenda da lista', async ({ ordersApi }) => {
    const order = await ordersApi.criar({ productId: 42, quantity: 2 });

    const response = await ordersApi.listar();
    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('application/json');

    const lista = (await response.json()) as Order[];
    expect(lista.length).toBeGreaterThan(0);

    expect(lista[0]).toEqual({
      id: expect.any(Number),
      userId: expect.any(Number),
      productId: expect.any(Number),
      productName: expect.any(String),
      quantity: expect.any(Number),
      total: expect.any(Number),
      status: expect.stringMatching(/^(NEW|PAID|CANCELLED)$/),
      createdAt: expect.stringMatching(/^\d{4}-\d{2}-\d{2}T/),
    });

    expect(lista.find((item) => item.id === order.id)).toMatchObject({
      id: order.id,
      status: 'NEW',
      total: 59.8,
    });

    const deletion = await ordersApi.apagar(order.id);
    expect(deletion.status()).toBe(204);
  });
});
