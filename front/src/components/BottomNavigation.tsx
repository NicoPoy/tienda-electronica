import { House, LayoutGrid, ReceiptText, ShoppingBag } from 'lucide-react';

interface Props {
  activeSection: 'inicio' | 'catalogo' | 'history' | 'cart' | 'admin' | 'product';
  cartCount: number;
  onNavigate: (section: 'inicio' | 'catalogo') => void;
  onHistory: () => void;
  onCart: () => void;
}

export function BottomNavigation({ activeSection, cartCount, onNavigate, onHistory, onCart }: Props) {
  return (
    <nav className="bottom-navigation" aria-label="Navegación móvil">
      <div className="bottom-navigation-inner">
        <a href="#inicio" aria-current={activeSection === 'inicio' ? 'location' : undefined}
          onClick={event => { event.preventDefault(); onNavigate('inicio'); }}>
          <House size={21} aria-hidden="true" />
          <span>Inicio</span>
        </a>
        <a href="#catalogo" aria-current={activeSection === 'catalogo' ? 'location' : undefined}
          onClick={event => { event.preventDefault(); onNavigate('catalogo'); }}>
          <LayoutGrid size={21} aria-hidden="true" />
          <span>Catálogo</span>
        </a>
        <button type="button" onClick={onHistory} aria-current={activeSection === 'history' ? 'page' : undefined}>
          <ReceiptText size={21} aria-hidden="true" />
          <span>Mis compras</span>
        </button>
        <button type="button" onClick={onCart} aria-current={activeSection === 'cart' ? 'page' : undefined}
          aria-label={`Carrito, ${cartCount} productos`}>
          <span className="bottom-cart-icon">
            <ShoppingBag size={21} aria-hidden="true" />
            {cartCount > 0 && <span className="bottom-cart-count" aria-hidden="true">{cartCount > 99 ? '99+' : cartCount}</span>}
          </span>
          <span>Carrito</span>
        </button>
      </div>
    </nav>
  );
}
