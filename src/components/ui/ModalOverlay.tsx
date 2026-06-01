/**
 * ModalOverlay — centered modal built on Metrik UI's Dialog.
 *
 * Keeps the original controlled API (isOpen / onClose / title / locked) so
 * existing call sites work unchanged, while rendering with Metrik UI.
 */
import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@juanarenas31/metrik-ui';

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
  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open && !locked) onClose();
      }}
    >
      <DialogContent
        hideCloseButton={locked}
        className="flex flex-col gap-0 overflow-hidden p-0 w-full max-h-[88vh]"
        style={{ maxWidth }}
        onEscapeKeyDown={(e) => {
          if (locked) e.preventDefault();
        }}
        onInteractOutside={(e) => {
          if (locked) e.preventDefault();
        }}
      >
        <DialogHeader className="px-5 py-3 border-b border-border space-y-0.5 text-left">
          <DialogTitle className="text-sm font-semibold leading-tight truncate tracking-tight">
            {title}
          </DialogTitle>
          {subtitle && (
            <DialogDescription className="text-xs leading-tight">{subtitle}</DialogDescription>
          )}
        </DialogHeader>

        <div className="flex-1 overflow-auto p-5 bg-bg">{children}</div>
      </DialogContent>
    </Dialog>
  );
};

export default ModalOverlay;
