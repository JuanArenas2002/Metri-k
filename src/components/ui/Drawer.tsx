/**
 * Drawer — right-side panel built on Metrik UI's Sheet.
 *
 * Keeps the original controlled API (isOpen / onClose / title / icon / footer)
 * so existing call sites work unchanged, while rendering with Metrik UI.
 */
import React from 'react';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from '@juanarenas31/metrik-ui';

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
  /** Whether the body wrapper applies overflow-y-auto. Default true. */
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
  return (
    <Sheet
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <SheetContent
        side="right"
        className="flex flex-col gap-0 p-0"
        style={{ width, maxWidth: '100vw' }}
      >
        <SheetHeader className="flex-row items-center gap-2.5 space-y-0 px-4 py-3 border-b border-border">
          {icon &&
            (typeof icon === 'string' ? (
              <span className="w-8 h-8 rounded-md flex items-center justify-center flex-shrink-0 bg-primary-soft text-primary">
                <span
                  className="material-symbols-outlined text-[17px]"
                  style={{ fontVariationSettings: "'FILL' 0, 'wght' 500" }}
                >
                  {icon}
                </span>
              </span>
            ) : (
              <span className="w-8 h-8 rounded-md flex items-center justify-center flex-shrink-0 bg-primary text-primary-fg">
                {icon}
              </span>
            ))}
          <span className="min-w-0">
            <SheetTitle className="text-sm font-semibold leading-tight truncate tracking-tight">
              {title}
            </SheetTitle>
            {subtitle && (
              <SheetDescription className="text-xs leading-tight truncate mt-0.5">
                {subtitle}
              </SheetDescription>
            )}
          </span>
        </SheetHeader>

        <div className={`flex-1 min-h-0 bg-bg ${bodyScroll ? 'overflow-y-auto' : 'overflow-hidden'}`}>
          {children}
        </div>

        {footer && (
          <SheetFooter className="flex-shrink-0 px-4 py-3 border-t border-border bg-surface">
            {footer}
          </SheetFooter>
        )}
      </SheetContent>
    </Sheet>
  );
};

export default Drawer;
