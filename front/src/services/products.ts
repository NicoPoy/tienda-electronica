import type { Product, ProductInput } from '../domain/product';
import { request } from './http';
import { adminAuthorization } from './auth';

export const productsApi = {
  list: () => request<Product[]>('/products'),
  create: (input: ProductInput, token: string) => request<Product>('/products', {
    method: 'POST', headers: adminAuthorization(token), body: JSON.stringify(input),
  }),
  update: (id: string, input: ProductInput, token: string) => request<Product>(`/products/${id}`, {
    method: 'PUT', headers: adminAuthorization(token), body: JSON.stringify(input),
  }),
  remove: (id: string, token: string) => request<void>(`/products/${id}`, {
    method: 'DELETE', headers: adminAuthorization(token),
  }),
};
