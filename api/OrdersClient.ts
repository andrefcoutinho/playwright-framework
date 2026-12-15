import type { APIRequestContext, APIResponse } from '@playwright/test';
import type { NewOrder, Order } from '../models/Order';

export class OrdersClient {
  constructor(private readonly api: APIRequestContext) {}

  async criar(dados: NewOrder): Promise<Order> {
    const response = await this.api.post('/api/orders', { data: dados });
    if (!response.ok()) {
      throw new Error(`Criar encomenda falhou: ${response.status()} ${await response.text()}`);
    }

    return (await response.json()) as Order;
  }

  obter(id: number): Promise<APIResponse> {
    return this.api.get(`/api/orders/${id}`);
  }

  apagar(id: number): Promise<APIResponse> {
    return this.api.delete(`/api/orders/${id}`);
  }
}
