/**
 * Drawer — animated right-side panel
 *
 * Rendered via ReactDOM.createPortal directly into document.body so it is
 * NEVER trapped inside an ancestor's stacking context.
 *
 * z-index hierarchy (all in root stacking context via portal):
 *   Backdrop  z-55  → below header (z-60) & sidebar (z-60) → they stay visible
 *   Panel     z-65  → above header & sidebar, always fully visible
 *
 * Panel top = CSS var(--header-height) published by Header.tsx via ResizeObserver.
 */
import React, { useEffect, useState, useRef } from 'react';
import { createPortal } from 'react-dom';
import { FiX } from 'react-icons/fi';

interface DrawerProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  /** Panel width (CSS value). Default: min(700px, 100vw) */
  width?: string;
  /** z-index base for the backdrop. Panel always uses zBase+10. Default: 55 */
  zBase?: number;
  children: React.ReactNode;
}

const Drawer: React.FC<DrawerProps> = ({
  isOpen,
  onClose,
  title,
  subtitle,
  icon,
  width = 'min(700px, 100vw)',
  zBase = 55,
  children,
}) => {
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);
  const panelRef               = useRef<HTMLDivElement>(null);

  // ── Mount → animate in; close → animate out → unmount ───────────────────────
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
  }, [isOpen]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Escape key ───────────────────────────────────────────────────────────────
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [isOpen, onClose]);

  // ── Body scroll lock ─────────────────────────────────────────────────────────
  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  if (!mounted) return null;

  return createPortal(
    <>
      {/* Backdrop — starts at --header-height; header & sidebar (z-60) sit above it */}
      <div
        className={
          `fixed left-0 right-0 bottom-0 transition-opacity duration-400 ${visible ? 'backdrop-blur-[2px] opacity-100' : 'opacity-0'}`
        }
        style={{
          top: 'var(--header-height, 56px)',
          zIndex: zBase,
          backgroundColor: 'rgba(15,23,42,0.35)',
        }}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Panel — z-65 keeps it above header (z-60) and sidebar (z-60) */}
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`fixed right-0 bottom-0 flex flex-col bg-white shadow-2xl transition-transform duration-500 ${visible ? 'animate-drawer-in' : 'animate-drawer-out'}`}
        style={{
          top: 'var(--header-height, 56px)',
          width,
          zIndex: zBase + 10,
          transform: visible ? 'translateX(0)' : 'translateX(100%)',
        }}
      >
        {/* Drawer header */}
        <div className="flex items-center justify-between px-4 sm:px-5 py-3 border-b border-slate-200 bg-white flex-shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            {icon && (
              <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center flex-shrink-0">
                {icon}
              </div>
            )}
            <div className="min-w-0">
              <h2 className="text-sm font-bold text-slate-800 leading-tight truncate">{title}</h2>
              {subtitle && (
                <p className="text-[10px] text-slate-400 leading-tight truncate">{subtitle}</p>
              )}
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors flex-shrink-0 ml-2"
            aria-label="Cerrar"
          >
            <FiX size={18} />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto bg-slate-50">
          {children}
        </div>
      </div>
    </>,
    document.body,
  );
};

// Animaciones personalizadas para el Drawer
// Agrega esto a tu CSS global si usas Tailwind, o aquí si usas CSS-in-JS
//
// @layer utilities {
//   @keyframes drawer-in {
//     0% { transform: translateX(100%) scale(0.98); opacity: 0.7; }
//     80% { transform: translateX(-8px) scale(1.01); opacity: 1; }
//     100% { transform: translateX(0) scale(1); opacity: 1; }
//   }
//   @keyframes drawer-out {
//     0% { transform: translateX(0) scale(1); opacity: 1; }
//     100% { transform: translateX(100%) scale(0.98); opacity: 0.7; }
//   }
//   .animate-drawer-in { animation: drawer-in 0.45s cubic-bezier(0.4,0,0.2,1); }
//   .animate-drawer-out { animation: drawer-out 0.32s cubic-bezier(0.4,0,0.2,1); }
// }

export default Drawer;
