/**
 * Drawer — animated right-side panel
 *
 * Handles internally:
 *  - mount/unmount with CSS transition (slide from right)
 *  - backdrop (below the sticky header via zIndex prop)
 *  - Escape key close
 *  - body scroll lock while open
 */
import React, { useEffect, useState, useRef } from 'react';
import { FiX } from 'react-icons/fi';

interface DrawerProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  /** Panel width (CSS value). Default: min(700px, 100vw) */
  width?: string;
  /** Pixels from top. Default: 0 (header z-60 overlaps panel naturally) */
  topOffset?: number;
  /** z-index base. Backdrop = z, panel = z+1. Default: 55 */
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
  topOffset = 0,
  zBase = 55,
  children,
}) => {
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  // Mount → animate in; close → animate out → unmount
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

  // Escape key
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [isOpen, onClose]);

  // Body scroll lock
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  if (!mounted) return null;

  return (
    <>
      {/* Backdrop — covers full viewport; header (z-60) and sidebar (z-60) sit above it */}
      <div
        className="fixed inset-0 transition-opacity duration-300"
        style={{
          zIndex: zBase,
          backgroundColor: 'rgba(15,23,42,0.5)',
          opacity: visible ? 1 : 0,
        }}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Panel */}
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="fixed right-0 bottom-0 flex flex-col bg-white shadow-2xl transition-transform duration-300 ease-out"
        style={{
          top: topOffset,
          width,
          zIndex: zBase + 1,
          transform: visible ? 'translateX(0)' : 'translateX(100%)',
        }}
      >
        {/* Header */}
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
    </>
  );
};

export default Drawer;
