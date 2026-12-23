export interface Order {
  id: string;
  created_at: string;
  status: string;
  items: {
    product_id: string;
    name: string;
    quantity: number;
    unit_price: string;
    subtotal: string;
  }[];
  total: string;
}

export function normalizeDni(value: string): string {
  return value.trim().replace(/[. ]/g, '');
}

export function isValidDni(value: string): boolean {
  return /^[0-9]{7,8}$/.test(normalizeDni(value));
}
