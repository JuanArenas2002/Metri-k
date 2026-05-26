import { useEffect, useState } from 'react';

interface Props {
  /** Scroll threshold in px before the button appears. */
  threshold?: number;
  position?: 'bottom-right' | 'bottom-left';
  label?: string;
}

/**
 * BackToTopButton — Soft SaaS floating action.
 *
 * Square-rounded surface card that lifts into view after `threshold` px of
 * scroll. Reads tokens, so it follows the active theme automatically.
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
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, left: 0, behavior: reduced ? 'auto' : 'smooth' });
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={label}
      title={label}
      className={[
        'fixed bottom-5 z-overlay',
        'group flex items-center justify-center',
        'w-10 h-10 rounded-full',
        'bg-surface text-text-soft',
        'border border-border',
        'shadow-md hover:shadow-lg',
        'transition-all duration-base ease-out-soft',
        'hover:text-accent hover:border-accent hover:-translate-y-0.5',
        'focus:outline-none focus-visible:shadow-focus',
        position === 'bottom-left' ? 'left-5' : 'right-5',
        visible
          ? 'opacity-100 translate-y-0 pointer-events-auto'
          : 'opacity-0 translate-y-2 pointer-events-none',
      ].join(' ')}
    >
      <span
        className="material-symbols-outlined text-[20px] transition-transform duration-base group-hover:-translate-y-px"
        style={{ fontVariationSettings: "'FILL' 0, 'wght' 500" }}
      >
        arrow_upward
      </span>
    </button>
  );
}
