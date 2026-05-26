/**
 * ModalOverlay — centered modal dialog.
 *
 * Rendered via createPortal into document.body so it always sits above
 * the sticky header and sidebar regardless of any ancestor stacking context.
 * All visuals consume design tokens — theme-aware.
 */
import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

interface ModalOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  /** CSS width value. Default: min(560px, 95vw) */
  maxWidth?: string;
  /** When true: disables X button, Escape key and click-outside (e.g. while loading) */
  locked?: boolean;
  children: React.ReactNode;
}

const ModalOverlay: React.FC<ModalOverlayProps> = ({
  isOpen,
  onClose,
  title,
  subtitle,
  maxWidth = 'min(560px, 95vw)',
  locked = false,
  children,
}) => {
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);

  // Mount → animate-in. Close → animate-out → unmount.
  useEffect(() => {
    let timeout: ReturnType<typeof setTimeout>;
    if (isOpen) {
      setMounted(true);
      requestAnimationFrame(() => setVisible(true));
    } else if (mounted) {
      setVisible(false);
      timeout = setTimeout(() => setMounted(false), 220);
    }
    return () => clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  // Esc to close (blocked when locked)
  useEffect(() => {
    if (!isOpen || locked) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [isOpen, onClose, locked]);

  // Body scroll lock
  useEffect(() => {
    if (!isOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [isOpen]);

  if (!mounted) return null;

  return createPortal(
    <div
      className="fixed inset-0 flex items-center justify-center p-4 sm:p-6"
      style={{
        zIndex: 'var(--z-modal)',
        background: visible ? 'rgba(0, 0, 0, 0.55)' : 'rgba(0, 0, 0, 0)',
        backdropFilter: visible ? 'blur(4px)' : 'blur(0px)',
        WebkitBackdropFilter: visible ? 'blur(4px)' : 'blur(0px)',
        transition: 'background-color var(--duration-base) var(--ease-out), backdrop-filter var(--duration-base) var(--ease-out)',
      }}
      onClick={(e) => {
        if (!locked && e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className="card flex flex-col overflow-hidden w-full"
        style={{
          maxWidth,
          maxHeight: '88vh',
          opacity: visible ? 1 : 0,
          transform: visible ? 'scale(1) translateY(0)' : 'scale(0.97) translateY(8px)',
          transition: 'opacity var(--duration-base) var(--ease-out), transform var(--duration-base) var(--ease-out)',
          boxShadow: 'var(--shadow-xl)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <header className="flex items-center justify-between gap-3 px-5 py-3 border-b border-border flex-shrink-0">
          <div className="min-w-0">
            <h2
              className="text-sm font-semibold leading-tight truncate text-text tracking-tight"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {title}
            </h2>
            {subtitle && (
              <p className="text-xs leading-tight text-text-muted mt-0.5">{subtitle}</p>
            )}
          </div>
          {!locked && (
            <button
              onClick={onClose}
              className="btn btn-ghost btn-icon flex-shrink-0"
              aria-label="Cerrar"
            >
              <span className="material-symbols-outlined text-[17px]">close</span>
            </button>
          )}
        </header>

        {/* Body */}
        <div className="flex-1 overflow-auto p-5 bg-bg">{children}</div>
      </div>
    </div>,
    document.body,
  );
};

export default ModalOverlay;
