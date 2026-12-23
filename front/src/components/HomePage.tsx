import { ArrowRight, LayoutGrid, ReceiptText, ShoppingBag, Zap } from 'lucide-react';
import type { Product } from '../domain/product';
import { ProductCard } from './ProductCard';

interface Props {
  products: Product[];
  categories: string[];
  cartCount: number;
  onBrowse: (category?: string) => void;
  onHistory: () => void;
  onCart: () => void;
  onProduct: (product: Product) => void;
  onAdd: (product: Product) => void;
}

export function HomePage({ products, categories, cartCount, onBrowse, onHistory, onCart, onProduct, onAdd }: Props) {
  const latestProducts = products.slice(-4).reverse();

  return (
    <div className="home-page">
      <section className="hero" aria-labelledby="home-title">
        <div className="hero-art" aria-hidden="true">
          <div className="art-grid" />
          <div className="orbit orbit-one" /><div className="orbit orbit-two" />
          <div className="orbit orbit-three" /><div className="orbit orbit-four" />
          <div className="orbit orbit-five" /><div className="orbit orbit-six" />
          <div className="art-mark"><Zap fill="currentColor" strokeWidth={1.5} /></div>
          <span className="art-point point-one" /><span className="art-point point-two" />
        </div>
        <div className="hero-copy">
          <h1 id="home-title">Tu próxima compra,<br /><span>más cerca.</span></h1>
          <p>Encontrá electrónica para tu día a día y armá tu carrito.</p>
          <button className="hero-button" onClick={() => onBrowse()}>
            Explorar catálogo <ArrowRight size={19} />
          </button>
        </div>
      </section>

      <section className="home-section" aria-label="Accesos de la tienda">
        <div className="home-shortcuts">
          <button className="home-shortcut" onClick={() => onBrowse()}>
            <span className="shortcut-icon"><LayoutGrid size={22} /></span>
            <span className="shortcut-copy"><strong>Catálogo</strong><span>Explorá todos los productos.</span></span>
            <ArrowRight size={18} className="shortcut-arrow" />
          </button>
          <button className="home-shortcut" onClick={onHistory}>
            <span className="shortcut-icon"><ReceiptText size={22} /></span>
            <span className="shortcut-copy"><strong>Mis compras</strong><span>Consultá tu historial con tu DNI.</span></span>
            <ArrowRight size={18} className="shortcut-arrow" />
          </button>
          <button className="home-shortcut" onClick={onCart}>
            <span className="shortcut-icon"><ShoppingBag size={22} /></span>
            <span className="shortcut-copy"><strong>Tu carrito</strong>
              <span>{cartCount ? `${cartCount} ${cartCount === 1 ? 'producto para revisar.' : 'productos para revisar.'}` : 'Reuní los productos que te interesan.'}</span>
            </span>
            <ArrowRight size={18} className="shortcut-arrow" />
          </button>
        </div>
      </section>

      {categories.length > 0 && (
        <section className="home-section" aria-labelledby="home-categories">
          <h2 id="home-categories">Explorá por categoría</h2>
          <div className="home-categories">
            {categories.map(category => (
              <button key={category} onClick={() => onBrowse(category)}>
                <span>{category}</span><ArrowRight size={17} />
              </button>
            ))}
          </div>
        </section>
      )}

      {latestProducts.length > 0 && (
        <section className="home-section" aria-labelledby="home-latest">
          <div className="home-section-heading">
            <h2 id="home-latest">Últimos productos</h2>
            <button className="home-view-all" onClick={() => onBrowse()}>Ver todos <ArrowRight size={16} /></button>
          </div>
          <div className="product-grid">
            {latestProducts.map(product => (
              <ProductCard key={product.id} product={product} onOpen={onProduct} onAdd={onAdd} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
