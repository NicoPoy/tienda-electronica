import { useCallback, useEffect, useState } from 'react';
import type { Product } from '../domain/product';
import { productsApi } from '../services/products';

export function useProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try { setProducts(await productsApi.list()); }
    catch { setError('No pudimos conectar con la API. Revisá que el backend esté disponible.'); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { void reload(); }, [reload]);
  return { products, loading, error, reload };
}
