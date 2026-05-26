/**
 * Drawer — animated right-side panel.
 *
 * Rendered via createPortal into document.body so it is never trapped inside
 * an ancestor's stacking context. Backdrop sits below the sticky header (so
 * the header remains usable), panel sits above everything else.
 *
 * All visuals consume design tokens — theme-aware automatically.
 */
import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

interface DrawerProps {
  isOpen: boolean;
  onClose: () => void;
  /** Title — string (preferred) or any ReactNode (legacy). */
  title: React.ReactNode;
  subtitle?: string;
  /** Material Symbols icon name (preferred), or any ReactNode (legacy). */
  icon?: React.ReactNode | string;
  /** Panel width (CSS value). Default min(440px, 100vw) */
  width?: string;
  /** Optional sticky footer slot */
  footer?: React.ReactNode;
  /**
   * Whether the body wrapper applies overflow-y-auto. Default true.
   * Set to false when the child needs to manage its own scroll regions
   * (e.g. sticky toolbar + scrollable list).
   */
  bodyScroll?: boolean;
  children: React.ReactNode;
}

const Drawer: React.FC<DrawerProps> = ({
  isOpen,
  onClose,
  title,
  subtitle,
  icon,
  width = 'min(440px, 100vw)',
  footer,
  bodyScroll = true,
  children,
}) => {
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  // Mount → animate-in. Close → animate-out → unmount.
  useEffect(() => {
    let timeout: ReturnType<typeof setTimeout>;
    if (isOpen) {
      setMounted(true);
      requestAnimationFrame(() => setVisible(true));
    } else if (mounted) {
      setVisible(false);
      timeout = setTimeout(() => setMounted(false), 320);
    }
    return () => clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  // Esc to close
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [isOpen, onClose]);

  // Lock body scroll while drawer is open
  useEffect(() => {
    if (!isOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [isOpen]);

  // Focus management — focus first focusable on open
  useEffect(() => {
    if (!visible || !panelRef.current) return;
    const focusable = panelRef.current.querySelector<HTMLElement>(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
    );
    focusable?.focus({ preventScroll: true });
  }, [visible]);

  if (!mounted) return null;

  return createPortal(
    <>
      {/* Backdrop — starts below the sticky header so the header stays usable */}
      <div
        className="fixed left-0 right-0 bottom-0 transition-opacity duration-base ease-out-soft"
        style={{
          top: 'var(--header-height, var(--layout-header-h))',
          zIndex: 'var(--z-drawer)',
          background: 'rgba(0, 0, 0, 0.40)',
          backdropFilter: visible ? 'blur(4px)' : 'blur(0px)',
          WebkitBackdropFilter: visible ? 'blur(4px)' : 'blur(0px)',
          opacity: visible ? 1 : 0,
        }}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Panel */}
      <aside
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="fixed right-0 bottom-0 flex flex-col bg-surface border-l border-border shadow-xl transition-transform duration-slow ease-out-soft"
        style={{
          top: 'var(--header-height, var(--layout-header-h))',
          width,
          zIndex: 'calc(var(--z-drawer) + 10)',
          transform: visible ? 'translateX(0)' : 'translateX(100%)',
        }}
      >
        {/* Header */}
        <header className="flex items-center justify-between gap-3 px-4 py-3 border-b border-border flex-shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            {icon &&
              (typeof icon === 'string' ? (
                <div
                  className="w-8 h-8 rounded-md flex items-center justify-center flex-shrink-0"
                  style={{
                    background: 'var(--color-accent-soft)',
                    color: 'var(--color-accent)',
                  }}
                >
                  <span
                    className="material-symbols-outlined text-[17px]"
                    style={{ fontVariationSettings: "'FILL' 0, 'wght' 500" }}
                  >
                    {icon}
                  </span>
                </div>
              ) : (
                <div
                  className="w-8 h-8 rounded-md flex items-center justify-center flex-shrink-0 text-accent-fg"
                  style={{ background: 'var(--color-accent)' }}
                >
                  {icon}
                </div>
              ))}
            <div className="min-w-0">
              {typeof title === 'string' ? (
                <h2
                  className="text-sm font-semibold leading-tight truncate text-text tracking-tight"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {title}
                </h2>
              ) : (
                <div className="text-sm leading-tight truncate text-text">{title}</div>
              )}
              {subtitle && (
                <p className="text-xs leading-tight truncate text-text-muted mt-0.5">
                  {subtitle}
                </p>
              )}
            </div>
          </div>
          <button
            onClick={onClose}
            className="btn btn-ghost btn-icon flex-shrink-0"
            aria-label="Cerrar"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </header>

        {/* Body — scroll managed here or by the child */}
        <div className={`flex-1 min-h-0 bg-bg ${bodyScroll ? 'overflow-y-auto' : 'overflow-hidden'}`}>
          {children}
        </div>

        {/* Optional sticky footer */}
        {footer && (
          <footer className="flex-shrink-0 px-4 py-3 border-t border-border bg-surface">
            {footer}
          </footer>
        )}
      </aside>
    </>,
    document.body,
  );
};

export default Drawer;
