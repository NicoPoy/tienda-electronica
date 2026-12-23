import { useState, type FormEvent } from 'react';
import { isValidDni, normalizeDni } from '../domain/order';
import type { Product } from '../domain/product';
import { ordersApi } from '../services/orders';

export function RecordPurchase({ products, token }: { products: Product[]; token: string }) {
  const [dni, setDni] = useState('');
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function save(event: FormEvent) {
    event.preventDefault();
    setMessage('');
    setError('');
    const items = products
      .filter(product => quantities[product.id] > 0)
      .map(product => ({ product_id: product.id, quantity: quantities[product.id] }));
    if (!isValidDni(dni) || items.length === 0) {
      setError('Ingresá un DNI válido y seleccioná al menos un producto.');
      return;
    }
    setBusy(true);
    try {
      const order = await ordersApi.record(normalizeDni(dni), items, token);
      setMessage(`Compra ${order.id.slice(0, 8).toUpperCase()} registrada.`);
      setDni('');
      setQuantities({});
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No pudimos registrar la compra.');
    } finally { setBusy(false); }
  }

  return (
    <form onSubmit={save} className="record-purchase">
      <h3>Registrar compra confirmada</h3>
      <p className="muted">Registrá ventas ya acordadas. Se guardan los precios actuales del catálogo. Gestioná el stock desde productos.</p>
      <label className="field">DNI del cliente
        <input inputMode="numeric" autoComplete="off" maxLength={20} required
          value={dni} onChange={event => setDni(event.target.value)} disabled={busy} />
      </label>
      {products.map(product => (
        <label className="field" key={product.id}>{product.name} · Cantidad
          <input type="number" min={0} max={1000000} step={1} disabled={busy}
            value={quantities[product.id] ?? 0}
            onChange={event => setQuantities(current => ({
              ...current, [product.id]: Number(event.target.value),
            }))} />
        </label>
      ))}
      {products.length === 0 && <p className="muted">Agregá productos al catálogo para registrar una compra.</p>}
      <button type="submit" className="primary-button" disabled={busy || products.length === 0}>
        {busy ? 'Guardando…' : 'Registrar compra'}
      </button>
      {error && <p className="error-message" role="alert">{error}</p>}
      {message && <p role="status">{message}</p>}
    </form>
  );
}
