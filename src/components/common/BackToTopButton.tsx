import { useEffect, useState } from 'react';
import { FiArrowUp } from 'react-icons/fi';

interface Props {
  /** Píxeles de scroll a partir de los cuales aparece el botón. Default 280. */
  threshold?: number;
  /** Override de posición. Default bottom-right. */
  position?: 'bottom-right' | 'bottom-left';
  /** Texto accesible / tooltip. */
  label?: string;
}

/**
 * Botón flotante "volver arriba". Aparece tras scrollear `threshold` px.
 * Smooth-scroll al tope. Respeta `prefers-reduced-motion`.
 * Montar una sola vez a nivel global (ej. en App.tsx).
 */
export default function BackToTopButton({
  threshold = 280,
  position = 'bottom-right',
  label = 'Volver arriba',
}: Props) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > threshold);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [threshold]);

  const handleClick = () => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, left: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  };

  const posStyle: React.CSSProperties = position === 'bottom-left'
    ? { left: 20 }
    : { right: 20 };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={label}
      title={label}
      style={{
        position: 'fixed',
        bottom: 24,
        ...posStyle,
        zIndex: 50,
        width: 44,
        height: 44,
        borderRadius: '50%',
        border: 'none',
        cursor: 'pointer',
        background: 'linear-gradient(135deg, #1E40AF 0%, #3B82F6 100%)',
        color: 'white',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: '0 6px 18px rgba(30,64,175,0.30)',
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0) scale(1)' : 'translateY(10px) scale(0.9)',
        pointerEvents: visible ? 'auto' : 'none',
        transition: 'opacity 0.2s ease, transform 0.2s ease, box-shadow 0.2s ease',
      }}
      onMouseEnter={e => {
        (e.currentTarget as HTMLElement).style.boxShadow = '0 10px 24px rgba(30,64,175,0.45)';
        (e.currentTarget as HTMLElement).style.transform = 'translateY(-2px) scale(1.04)';
      }}
      onMouseLeave={e => {
        (e.currentTarget as HTMLElement).style.boxShadow = '0 6px 18px rgba(30,64,175,0.30)';
        (e.currentTarget as HTMLElement).style.transform = 'translateY(0) scale(1)';
      }}
    >
      <FiArrowUp size={20} />
    </button>
  );
}
