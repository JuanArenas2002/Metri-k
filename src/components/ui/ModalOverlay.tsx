/**
 * ModalOverlay — centered modal dialog
 *
 * Rendered via ReactDOM.createPortal directly into document.body so it is
 * NEVER trapped inside an ancestor's stacking context. This guarantees it
 * always appears above the sticky header and sidebar regardless of z-index.
 */
import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { FiX } from 'react-icons/fi';

interface ModalOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  /** CSS width value. Default: min(900px, 95vw) */
  maxWidth?: string;
  /** z-index. Default: 200 — well above header/sidebar/drawer */
  zIndex?: number;
  /** When true: disables X button, Escape key and click-outside (e.g. while loading) */
  locked?: boolean;
  children: React.ReactNode;
}

const ModalOverlay: React.FC<ModalOverlayProps> = ({
  isOpen,
  onClose,
  title,
  subtitle,
  maxWidth = 'min(900px, 95vw)',
  zIndex = 200,
  locked = false,
  children,
}) => {
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let timeout: ReturnType<typeof setTimeout>;
    if (isOpen) {
      setMounted(true);
      requestAnimationFrame(() => setVisible(true));
    } else if (mounted) {
      setVisible(false);
      timeout = setTimeout(() => setMounted(false), 250);
    }
    return () => clearTimeout(timeout);
  }, [isOpen]); // eslint-disable-line react-hooks/exhaustive-deps

  // Escape key — blocked when locked
  useEffect(() => {
    if (!isOpen || locked) return;
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [isOpen, onClose, locked]);

  // Body scroll lock
  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  if (!mounted) return null;

  return createPortal(
    <div
      className="fixed inset-0 flex items-center justify-center p-4 sm:p-6"
      style={{
        zIndex,
        backgroundColor: `rgba(15,23,42,${visible ? 0.75 : 0})`,
        transition: 'background-color 250ms ease',
      }}
      onClick={(e) => { if (!locked && e.target === e.currentTarget) onClose(); }}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl flex flex-col overflow-hidden w-full"
        style={{
          maxWidth,
          maxHeight: '88vh',
          opacity: visible ? 1 : 0,
          transform: visible ? 'scale(1) translateY(0)' : 'scale(0.96) translateY(12px)',
          transition: 'opacity 250ms ease, transform 250ms ease',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-slate-100 flex-shrink-0 bg-white">
          <div className="min-w-0">
            <span className="text-sm font-bold text-slate-800 leading-tight block truncate">{title}</span>
            {subtitle && (
              <span className="text-[10px] text-slate-400 leading-tight block">{subtitle}</span>
            )}
          </div>
          {!locked && (
            <button
              onClick={onClose}
              className="ml-3 p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors flex-shrink-0"
              aria-label="Cerrar"
            >
              <FiX size={16} />
            </button>
          )}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-auto p-4 sm:p-5">
          {children}
        </div>
      </div>
    </div>,
    document.body,
  );
};

export default ModalOverlay;
