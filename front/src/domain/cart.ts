export interface CartLine {
  productId: string;
  quantity: number;
}

export function addToCart(lines: CartLine[], productId: string, stock: number): CartLine[] {
  if (stock < 1) return lines;
  const existing = lines.find(line => line.productId === productId);
  if (!existing) return [...lines, { productId, quantity: 1 }];
  return lines.map(line => line.productId === productId
    ? { ...line, quantity: Math.min(line.quantity + 1, stock) }
    : line);
}

export function updateQuantity(lines: CartLine[], productId: string, quantity: number, stock: number): CartLine[] {
  if (quantity <= 0 || stock <= 0) return lines.filter(line => line.productId !== productId);
  return lines.map(line => line.productId === productId
    ? { ...line, quantity: Math.min(quantity, stock) }
    : line);
}
