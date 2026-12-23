import type { Product, ProductInput } from '../domain/product';

const baseUrl = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '');

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${baseUrl}/api${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...options.headers },
  });
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new Error(typeof body?.detail === 'string' ? body.detail : 'No se pudo completar la solicitud.');
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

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
