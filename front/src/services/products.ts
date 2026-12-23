import type { Product, ProductInput } from '../domain/product';
import { request } from './http';

const authorization = (token: string): Record<string, string> =>
  token ? { Authorization: `Bearer ${token}` } : {};

export const productsApi = {
  list: () => request<Product[]>('/products'),
  create: (input: ProductInput, token: string) => request<Product>('/products', {
    method: 'POST', headers: authorization(token), body: JSON.stringify(input),
  }),
  update: (id: string, input: ProductInput, token: string) => request<Product>(`/products/${id}`, {
    method: 'PUT', headers: authorization(token), body: JSON.stringify(input),
  }),
  remove: (id: string, token: string) => request<void>(`/products/${id}`, {
    method: 'DELETE', headers: authorization(token),
  }),
};
