import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * Scrollea la ventana al tope cada vez que cambia la ruta.
 * Si la URL trae `#hash`, lo respeta y hace scroll al elemento.
 * Montar una sola vez dentro del Router (ej. en App.tsx). No renderiza UI.
 */
export default function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const el = document.getElementById(hash.slice(1));
      if (el) {
        el.scrollIntoView({ behavior: 'auto', block: 'start' });
        return;
      }
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [pathname, hash]);

  return null;
}
