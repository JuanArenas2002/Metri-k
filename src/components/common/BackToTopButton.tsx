import { useEffect, useState } from 'react';
import { Button } from '@juanarenas31/metrik-ui';

interface Props {
  /** Scroll threshold in px before the button appears. */
  threshold?: number;
  position?: 'bottom-right' | 'bottom-left';
  label?: string;
}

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
    <Button
      variant="secondary"
      size="icon"
      onClick={handleClick}
      aria-label={label}
      title={label}
      className={[
        'group fixed bottom-16 z-overlay rounded-full shadow-md hover:shadow-lg',
        'transition-all duration-base ease-metrik hover:-translate-y-0.5',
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
    </Button>
  );
}
