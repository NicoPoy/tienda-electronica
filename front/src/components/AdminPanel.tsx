import { useState, type FormEvent } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { formatPrice, type Product, type ProductInput } from '../domain/product';
import { productsApi } from '../services/products';
import { Modal } from './Modal';
import { RecordPurchase } from './RecordPurchase';
import { loginAdmin } from '../services/auth';

const emptyForm = (): ProductInput => ({
  name: '', category: '', description: '', price: 0, stock: 0, image_url: null,
});

interface Props {
  products: Product[];
  onClose: () => void;
  onChanged: () => Promise<void>;
}

export function AdminPanel({ products, onClose, onChanged }: Props) {
  const [token, setToken] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [form, setForm] = useState<ProductInput | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function login(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      setToken(await loginAdmin(username, password));
      setPassword('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo iniciar sesión.');
    } finally { setBusy(false); }
  }

  if (!token) {
    return (
      <Modal title="Acceso administrador" onClose={onClose}>
        <form onSubmit={login}>
          <p className="modal-description">Ingresá tus credenciales para administrar la tienda.</p>
          <label className="field">Usuario
            <input required autoComplete="username" autoCapitalize="none" spellCheck={false}
              value={username} onChange={event => setUsername(event.target.value)} disabled={busy} />
          </label>
          <label className="field">Contraseña
            <input required type="password" autoComplete="current-password"
              value={password} onChange={event => setPassword(event.target.value)} disabled={busy} />
          </label>
          <button type="submit" className="primary-button" disabled={busy}>
            {busy ? 'Ingresando…' : 'Ingresar'}
          </button>
          {error && <p className="error-message" role="alert">{error}</p>}
        </form>
      </Modal>
    );
  }

  function startNew() {
    setEditing(null); setForm(emptyForm()); setError('');
  }
  function edit(product: Product) {
    const { id, ...input } = product;
    setEditing(id); setForm(input); setError('');
  }
  async function save(event: FormEvent) {
    event.preventDefault();
    if (!form) return;
    setBusy(true); setError('');
    try {
      const input = { ...form, name: form.name.trim(), category: form.category.trim(),
        description: form.description.trim(), image_url: form.image_url?.trim() || null };
      if (editing) await productsApi.update(editing, input, token);
      else await productsApi.create(input, token);
      await onChanged();
      setForm(null); setEditing(null);
    } catch (err) { setError(err instanceof Error ? err.message : 'No se pudo guardar.'); }
    finally { setBusy(false); }
  }
  async function remove(product: Product) {
    if (!window.confirm(`¿Eliminar “${product.name}” del catálogo?`)) return;
    setBusy(true); setError('');
    try { await productsApi.remove(product.id, token); await onChanged(); }
    catch (err) { setError(err instanceof Error ? err.message : 'No se pudo eliminar.'); }
    finally { setBusy(false); }
  }
  return (
    <Modal title="Administración" onClose={onClose}>
      <p className="modal-description">Gestioná el catálogo de la tienda.</p>
      <button className="secondary-button" disabled={busy} onClick={() => {
        setToken(''); setForm(null); setEditing(null); setError('');
      }}>Cerrar sesión</button>
      {error && <p className="error-message" role="alert">{error}</p>}
      {form ? (
        <form className="product-form" onSubmit={save}>
          <h3>{editing ? 'Editar producto' : 'Nuevo producto'}</h3>
          <label className="field">Nombre
            <input required maxLength={120} value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
          </label>
          <label className="field">Categoría
            <input required maxLength={60} value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} />
          </label>
          <div className="field-row">
            <label className="field">Precio (ARS)
              <input type="number" required min="0.01" max="1000000000" step="0.01" value={form.price || ''}
                onChange={e => setForm({ ...form, price: Number(e.target.value) })} />
            </label>
            <label className="field">Stock
              <input type="number" required min="0" max="1000000" step="1" value={form.stock}
                onChange={e => setForm({ ...form, stock: Number(e.target.value) })} />
            </label>
          </div>
          <label className="field">Descripción
            <textarea maxLength={2000} rows={3} value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })} />
          </label>
          <label className="field">URL de imagen (opcional)
            <input type="url" value={form.image_url ?? ''} onChange={e => setForm({ ...form, image_url: e.target.value })} />
          </label>
          <div className="button-row">
            <button className="primary-button" disabled={busy} type="submit">Guardar</button>
            <button className="secondary-button" disabled={busy} type="button" onClick={() => setForm(null)}>Cancelar</button>
          </div>
        </form>
      ) : (
        <div className="admin-list">
          <button className="primary-button" onClick={startNew}><Plus size={18} /> Nuevo producto</button>
          {products.length === 0 && <p className="muted">No hay productos para administrar.</p>}
          {products.map(product => (
            <div className="admin-item" key={product.id}>
              <div><strong>{product.name}</strong><span>{formatPrice(product.price)}</span></div>
              <button className="icon-button" aria-label={`Editar ${product.name}`} onClick={() => edit(product)}><Pencil size={17} /></button>
              <button className="icon-button" disabled={busy} aria-label={`Eliminar ${product.name}`} onClick={() => void remove(product)}><Trash2 size={17} /></button>
            </div>
          ))}
        </div>
      )}
      {!form && <RecordPurchase products={products} token={token} />}
    </Modal>
  );
}
