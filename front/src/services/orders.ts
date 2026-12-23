import type { Order } from '../domain/order';
import { request } from './http';

export const ordersApi = {
  history: (dni: string) => request<Order[]>('/orders/history', {
    method: 'POST', cache: 'no-store', body: JSON.stringify({ dni }),
  }),
  record: (dni: string, items: { product_id: string; quantity: number }[], token: string) =>
    request<Order>('/orders', {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: JSON.stringify({ dni, items }),
    }),
};
