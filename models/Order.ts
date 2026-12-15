export type OrderStatus = 'NEW' | 'PAID' | 'CANCELLED';

export interface Order {
  id: number;
  userId: number;
  productId: number;
  productName: string;
  quantity: number;
  total: number;
  status: OrderStatus;
  createdAt: string;
}

export type NewOrder = Pick<Order, 'productId' | 'quantity'>;

export type OrderPatch = Partial<NewOrder & Pick<Order, 'status'>>;
