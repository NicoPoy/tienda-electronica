import { useState, type FormEvent } from 'react';
import { isValidDni, normalizeDni, type Order } from '../domain/order';
import { formatPrice } from '../domain/product';
import { ordersApi } from '../services/orders';
import { Modal } from './Modal';

export function PurchaseHistory({ onClose }: { onClose: () => void }) {
  const [dni, setDni] = useState('');
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function search(event: FormEvent) {
    event.preventDefault();
    setOrders(null);
    setError('');
    if (!isValidDni(dni)) {
      setError('Ingresá un DNI de 7 u 8 números.');
      return;
    }
    setBusy(true);
    try { setOrders(await ordersApi.history(normalizeDni(dni))); }
    catch (err) { setError(err instanceof Error ? err.message : 'No pudimos consultar las compras.'); }
    finally { setBusy(false); }
  }

  return (
    <Modal title="Mis compras" onClose={onClose}>
      <p className="modal-description">Ingresá tu DNI para consultar tus compras.</p>
      <form onSubmit={search}>
        <label className="field">DNI
          <input type="text" inputMode="numeric" autoComplete="off" maxLength={20}
            required value={dni} disabled={busy} placeholder="Sin puntos"
            onChange={event => { setDni(event.target.value); setOrders(null); setError(''); }} />
        </label>
        <button type="submit" className="primary-button" disabled={busy}>
          {busy ? 'Consultando…' : 'Ver mis compras'}
        </button>
      </form>
      <div className="history-results" aria-live="polite" aria-busy={busy}>
        {error && <p className="error-message" role="alert">{error}</p>}
        {orders?.length === 0 && <p className="muted">Todavía no hay compras registradas para ese DNI.</p>}
        {orders?.map(order => (
          <article className="history-order" key={order.id}>
            <h3>Pedido {order.id.slice(0, 8).toUpperCase()}</h3>
            <time dateTime={order.created_at}>{new Date(order.created_at).toLocaleDateString('es-AR')}</time>
            <span className="category-label">{order.status === 'confirmed' ? 'Confirmado' : order.status}</span>
            <ul>{order.items.map(item => (
              <li key={item.product_id}>
                <span>{item.quantity} × {item.name}</span>
                <strong>{formatPrice(Number(item.subtotal))}</strong>
              </li>
            ))}</ul>
            <div className="cart-total"><span>Total</span><strong>{formatPrice(Number(order.total))}</strong></div>
          </article>
        ))}
      </div>
    </Modal>
  );
}
