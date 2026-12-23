import { request } from './http';

export async function loginAdmin(username: string, password: string): Promise<string> {
  const bytes = new TextEncoder().encode(`${username}:${password}`);
  const encoded = btoa(Array.from(bytes, byte => String.fromCharCode(byte)).join(''));
  const authorization = `Basic ${encoded}`;
  await request('/auth/login', {
    method: 'POST',
    cache: 'no-store',
    headers: { Authorization: authorization },
  });
  return authorization;
}

export function adminAuthorization(credential: string): Record<string, string> {
  if (!credential) return {};
  return { Authorization: credential.startsWith('Basic ') ? credential : `Bearer ${credential}` };
}
