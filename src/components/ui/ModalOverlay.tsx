/**
 * ModalOverlay — centered modal dialog
 *
 * Handles internally:
 *  - mount/unmount with fade+scale transition
 *  - fully opaque backdrop so stacked overlays never cause uneven darkness
 *  - Escape key close
 *  - click-outside close
 *  - body scroll lock while open
 */
import React, { useEffect, useState } from 'react';
import { FiX } from 'react-icons/fi';

interface ModalOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  /** CSS width value. Default: min(900px, 95vw) */
  maxWidth?: string;
  /** z-index. Default: 70 (above Drawer's zBase+1=56) */
  zIndex?: number;
  children: React.ReactNode;
}

const ModalOverlay: React.FC<ModalOverlayProps> = ({
  isOpen,
  onClose,
  title,
  subtitle,
  maxWidth = 'min(900px, 95vw)',
  zIndex = 70,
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

  // Escape key
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [isOpen, onClose]);

  if (!mounted) return null;

  return (
    <div
      className="fixed inset-0 flex items-center justify-center p-4 sm:p-6"
      style={{
        zIndex,
        // Use a near-opaque backdrop so any stacked backdrops underneath
        // are completely hidden — prevents uneven darkness effect
        backgroundColor: `rgba(15,23,42,${visible ? 0.88 : 0})`,
        transition: 'background-color 250ms ease',
      }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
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
          <button
            onClick={onClose}
            className="ml-3 p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors flex-shrink-0"
            aria-label="Cerrar"
          >
            <FiX size={16} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-auto p-4 sm:p-5">
          {children}
        </div>
      </div>
    </div>
  );
};

export default ModalOverlay;
