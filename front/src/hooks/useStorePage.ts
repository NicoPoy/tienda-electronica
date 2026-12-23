import { useEffect, useState } from 'react';

type StorePage = 'inicio' | 'catalogo';

function pageFromHash(): StorePage {
  return window.location.hash === '#catalogo' ? 'catalogo' : 'inicio';
}

export function useStorePage() {
  const [page, setPage] = useState<StorePage>(pageFromHash);

  useEffect(() => {
    const updatePage = () => setPage(pageFromHash());
    window.addEventListener('hashchange', updatePage);
    return () => window.removeEventListener('hashchange', updatePage);
  }, []);

  useEffect(() => {
    document.title = `${page === 'inicio' ? 'Inicio' : 'Catálogo'} · Tienda de electrónica`;
    window.scrollTo({ top: 0, behavior: 'instant' });
    document.getElementById('main-content')?.focus({ preventScroll: true });
  }, [page]);

  function navigate(target: StorePage) {
    setPage(target);
    if (pageFromHash() !== target) window.location.hash = target;
    else window.scrollTo({ top: 0 });
  }

  return { page, navigate };
}
