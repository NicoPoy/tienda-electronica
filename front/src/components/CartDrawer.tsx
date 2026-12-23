import { Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import type { CartLine } from '../domain/cart';
import { formatPrice, type Product } from '../domain/product';
import { Modal } from './Modal';

interface Props {
  lines: CartLine[];
  products: Product[];
  onClose: () => void;
  onUpdate: (id: string, quantity: number, stock: number) => void;
  onClear: () => void;
}

export function CartDrawer({ lines, products, onClose, onUpdate, onClear }: Props) {
  const items = lines.map(line => ({ ...line, product: products.find(p => p.id === line.productId) }));
  const total = items.reduce((sum, item) => sum + (item.product ? item.product.price * item.quantity : 0), 0);
  return (
    <Modal title="Tu carrito" onClose={onClose} drawer>
      {items.length === 0 ? (
        <div className="cart-empty"><ShoppingBag size={38} strokeWidth={1.4} /><h3>Tu carrito está vacío</h3>
          <p>Agregá productos desde el catálogo.</p>
          <button className="primary-button" onClick={onClose}>Seguir explorando</button>
        </div>
      ) : (
        <>
          <div className="cart-items">
            {items.map(({ productId, quantity, product }) => (
              <div className="cart-item" key={productId}>
                <div className="cart-item-title"><strong>{product?.name ?? 'Producto no disponible'}</strong>
                  <button className="icon-button" aria-label="Quitar producto" onClick={() => onUpdate(productId, 0, 0)}><Trash2 size={16} /></button>
                </div>
                {product && <p>{formatPrice(product.price)}</p>}
                <div className="quantity">
                  <button aria-label="Restar una unidad" onClick={() => onUpdate(productId, quantity - 1, product?.stock ?? 0)}><Minus size={15} /></button>
                  <span>{quantity}</span>
                  <button aria-label="Sumar una unidad" disabled={!product || quantity >= product.stock}
                    onClick={() => onUpdate(productId, quantity + 1, product?.stock ?? 0)}><Plus size={15} /></button>
                </div>
              </div>
            ))}
          </div>
          <div className="cart-summary">
            <div className="cart-total"><span>Subtotal disponible</span><strong>{formatPrice(total)}</strong></div>
            <div className="button-row">
              <button className="secondary-button" onClick={onClear}>Vaciar carrito</button>
              <button className="primary-button" onClick={onClose}>Seguir explorando</button>
            </div>
          </div>
        </>
      )}
    </Modal>
  );
}
