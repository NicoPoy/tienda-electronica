import { ImageOff, Plus } from 'lucide-react';
import { formatPrice, type Product } from '../domain/product';

interface Props {
  product: Product;
  onOpen: (product: Product) => void;
  onAdd: (product: Product) => void;
}

export function ProductCard({ product, onOpen, onAdd }: Props) {
  return (
    <article className="product-card">
      <button className="product-image" onClick={() => onOpen(product)} aria-label={`Ver ${product.name}`}>
        {product.image_url
          ? <img src={product.image_url} alt={product.name} loading="lazy" />
          : <ImageOff size={30} strokeWidth={1.5} />}
      </button>
      <div className="product-info">
        <span className="category-label">{product.category}</span>
        <button className="product-name" onClick={() => onOpen(product)}>{product.name}</button>
        <div className="product-bottom">
          <strong>{formatPrice(product.price)}</strong>
          <button className="small-add" disabled={!product.stock} onClick={() => onAdd(product)}
            aria-label={`Agregar ${product.name} al carrito`}>
            <Plus size={19} /><span>Agregar</span>
          </button>
        </div>
        {!product.stock && <span className="muted">Sin stock</span>}
      </div>
    </article>
  );
}
