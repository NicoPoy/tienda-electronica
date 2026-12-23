import { useEffect, useMemo, useState } from 'react';
import {
  ArrowUp, ArrowRight, Boxes, ChevronDown, PackageOpen, ReceiptText, Search,
  Settings2, ShoppingBag, X, Zap,
} from 'lucide-react';
import { AdminPanel } from './components/AdminPanel';
import { CartDrawer } from './components/CartDrawer';
import { Modal } from './components/Modal';
import { ProductCard } from './components/ProductCard';
import { PurchaseHistory } from './components/PurchaseHistory';
import { BottomNavigation } from './components/BottomNavigation';
import { formatPrice, type Product } from './domain/product';
import { useCart } from './hooks/useCart';
import { useProducts } from './hooks/useProducts';
import './styles.css';

type Sort = 'default' | 'price-asc' | 'price-desc' | 'name';

export default function App() {
  const { products, loading, error, reload } = useProducts();
  const cart = useCart();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [sort, setSort] = useState<Sort>('default');
  const [panel, setPanel] = useState<'cart' | 'admin' | 'history' | null>(null);
  const [selected, setSelected] = useState<Product | null>(null);
  const [activeNav, setActiveNav] = useState<'inicio' | 'catalogo'>('inicio');
  const categories = useMemo(() => [...new Set(products.map(p => p.category))].sort(), [products]);
  const visible = useMemo(() => {
    const query = search.trim().toLocaleLowerCase('es');
    const result = products.filter(p =>
      (!category || p.category === category) &&
      (!query || `${p.name} ${p.category} ${p.description}`.toLocaleLowerCase('es').includes(query)));
    if (sort === 'price-asc') result.sort((a, b) => a.price - b.price);
    if (sort === 'price-desc') result.sort((a, b) => b.price - a.price);
    if (sort === 'name') result.sort((a, b) => a.name.localeCompare(b.name, 'es'));
    return result;
  }, [products, search, category, sort]);
  const cartCount = cart.lines.reduce((sum, line) => sum + line.quantity, 0);

  useEffect(() => {
    let frame = 0;
    function updateSection() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const catalog = document.getElementById('catalogo');
        const header = document.querySelector('.site-header');
        if (!catalog || !header) return;
        const catalogIsVisible = catalog.getBoundingClientRect().top <= header.getBoundingClientRect().bottom + 64;
        setActiveNav(catalogIsVisible ? 'catalogo' : 'inicio');
      });
    }
    updateSection();
    window.addEventListener('scroll', updateSection, { passive: true });
    window.addEventListener('resize', updateSection);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', updateSection);
      window.removeEventListener('resize', updateSection);
    };
  }, []);

  function navigate(target: 'inicio' | 'catalogo') {
    setActiveNav(target);
    if (target === 'inicio') {
      window.scrollTo({ top: 0 });
    } else {
      document.getElementById(target)?.scrollIntoView();
    }
  }
  function add(product: Product) {
    cart.add(product.id, product.stock);
    setSelected(null);
    setPanel('cart');
  }
  function changeSearch(value: string) {
    setSearch(value);
    if (value) setActiveNav('catalogo');
  }

  return (
    <>
      <header className="site-header">
        <div className="header-inner shell">
          <a className="brand" href="#inicio" onClick={e => { e.preventDefault(); navigate('inicio'); }} aria-label="Tienda de electrónica, inicio">
            <span className="brand-mark"><Zap size={23} fill="currentColor" strokeWidth={2} /></span>
            <span>Electrónica</span>
          </a>
          <nav className="main-nav" aria-label="Navegación principal">
            <a href="#inicio" className={activeNav === 'inicio' ? 'active' : ''}
              onClick={e => { e.preventDefault(); navigate('inicio'); }}>Inicio</a>
            <a href="#catalogo" className={activeNav === 'catalogo' ? 'active' : ''}
              onClick={e => { e.preventDefault(); navigate('catalogo'); }}>Catálogo</a>
          </nav>
          <form className="search-box" role="search" onSubmit={event => {
            event.preventDefault();
            if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
            navigate('catalogo');
          }}>
            <input type="search" aria-label="Buscar productos" placeholder="Buscar productos" value={search}
              onChange={e => changeSearch(e.target.value)} enterKeyHint="search" />
            {search && <button type="button" className="search-clear" aria-label="Borrar búsqueda"
              onClick={() => setSearch('')}><X size={18} /></button>}
            <button type="submit" className="search-submit" aria-label="Buscar"><Search size={21} strokeWidth={1.8} /></button>
          </form>
          <div className="header-actions">
            <button className="history-button desktop-history" onClick={() => setPanel('history')}>
              <ReceiptText size={18} /> Mis compras
            </button>
            <button className="cart-button" onClick={() => setPanel('cart')} aria-label={`Abrir carrito, ${cartCount} productos`}>
              <ShoppingBag size={20} strokeWidth={1.8} /><span>{cartCount > 99 ? '99+' : cartCount}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="shell">
        <section className="hero" id="inicio">
          <div className="hero-art" aria-hidden="true">
            <div className="art-grid" />
            <div className="orbit orbit-one" /><div className="orbit orbit-two" />
            <div className="orbit orbit-three" /><div className="orbit orbit-four" />
            <div className="orbit orbit-five" /><div className="orbit orbit-six" />
            <div className="art-mark"><Zap fill="currentColor" strokeWidth={1.5} /></div>
            <span className="art-point point-one" /><span className="art-point point-two" />
          </div>
          <div className="hero-copy">
            <h1>Electrónica,<br /><span>a tu alcance.</span></h1>
            <p>Explorá nuestro catálogo de tecnología para tu día a día.</p>
            <button className="hero-button" onClick={() => navigate('catalogo')}>
              Ver catálogo <ArrowRight size={19} />
            </button>
          </div>
        </section>

        <section className="catalog" id="catalogo">
          <div className="catalog-heading">
            <div>
              <h2>Catálogo</h2>
              {!loading && !error && products.length > 0 && (
                <p className="catalog-count">{visible.length} {visible.length === 1 ? 'producto' : 'productos'}</p>
              )}
            </div>
          </div>
          <div className="catalog-toolbar">
            <div className="filter-controls">
              <label className="select-wrap">
                <span className="sr-only">Categoría</span>
                <select value={category} onChange={e => setCategory(e.target.value)}>
                  <option value="">Categorías</option>
                  {categories.map(c => <option key={c} value={c}>{c}</option>)}
                </select><ChevronDown size={16} />
              </label>
              <label className="select-wrap">
                <span className="sr-only">Ordenar productos</span>
                <select value={sort} onChange={e => setSort(e.target.value as Sort)}>
                  <option value="default">Ordenar por</option>
                  <option value="price-asc">Menor precio</option>
                  <option value="price-desc">Mayor precio</option>
                  <option value="name">Nombre A–Z</option>
                </select><ChevronDown size={16} />
              </label>
            </div>
          </div>
          {loading ? <div className="empty-panel"><p>Cargando catálogo…</p></div> : error ? (
            <div className="empty-panel" role="alert">
              <div className="empty-icon"><Boxes size={32} /></div>
              <h3>API no disponible</h3><p>{error}</p>
              <button className="primary-button" onClick={() => void reload()}>Reintentar</button>
            </div>
          ) : visible.length ? (
            <div className="product-grid">
              {visible.map(product => <ProductCard key={product.id} product={product} onOpen={setSelected} onAdd={add} />)}
            </div>
          ) : (
            <div className="empty-panel">
              <div className="empty-icon"><PackageOpen size={34} strokeWidth={1.6} /></div>
              <h3>{products.length ? 'No encontramos resultados' : 'Estamos preparando el catálogo'}</h3>
              <p>{products.length ? 'Probá con otra búsqueda o cambiá los filtros.' : 'Los productos disponibles aparecerán acá.'}</p>
              {products.length > 0 && (
                <button className="secondary-button" onClick={() => { setSearch(''); setCategory(''); setSort('default'); }}>Limpiar filtros</button>
              )}
            </div>
          )}
        </section>
      </main>
      <footer className="site-footer shell">
        <span>Tienda de electrónica</span>
        <div className="footer-actions">
          <button onClick={() => setPanel('admin')}><Settings2 size={15} /> Administración</button>
          <button aria-label="Volver arriba" title="Volver arriba" onClick={() => navigate('inicio')}><ArrowUp size={18} /></button>
        </div>
      </footer>
      <BottomNavigation activeSection={activeNav} cartCount={cartCount}
        onNavigate={navigate} onHistory={() => setPanel('history')} onCart={() => setPanel('cart')} />
      {panel === 'admin' && <AdminPanel products={products} onClose={() => setPanel(null)} onChanged={reload} />}
      {panel === 'history' && <PurchaseHistory onClose={() => setPanel(null)} />}
      {panel === 'cart' && <CartDrawer lines={cart.lines} products={products} onClose={() => setPanel(null)}
        onUpdate={cart.update} onClear={cart.clear} />}
      {selected && <Modal title={selected.name} onClose={() => setSelected(null)}>
        {selected.image_url && <img className="detail-image" src={selected.image_url} alt={selected.name} />}
        <span className="category-label">{selected.category}</span>
        <p className="detail-description">{selected.description}</p>
        <div className="product-bottom"><strong>{formatPrice(selected.price)}</strong>
          <span className="muted">{selected.stock} unidades</span></div>
        <button className="primary-button detail-add" disabled={!selected.stock} onClick={() => add(selected)}>
          <ShoppingBag size={18} /> Agregar al carrito
        </button>
      </Modal>}
    </>
  );
}
