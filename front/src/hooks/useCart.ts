import { useEffect, useState } from 'react';
import { addToCart, updateQuantity, type CartLine } from '../domain/cart';

const STORAGE_KEY = 'voltio.cart.v1';

function readCart(): CartLine[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
    if (!Array.isArray(value)) return [];
    return value.filter((line): line is CartLine =>
      typeof line?.productId === 'string' && Number.isInteger(line.quantity) && line.quantity > 0);
  } catch { return []; }
}

export function useCart() {
  const [lines, setLines] = useState<CartLine[]>(readCart);
  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(lines)); } catch { /* Storage may be unavailable. */ }
  }, [lines]);
  return {
    lines,
    add: (id: string, stock: number) => setLines(current => addToCart(current, id, stock)),
    update: (id: string, quantity: number, stock: number) =>
      setLines(current => updateQuantity(current, id, quantity, stock)),
    clear: () => setLines([]),
  };
}
