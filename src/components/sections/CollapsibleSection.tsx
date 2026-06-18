import React, { useState } from 'react';

interface CollapsibleSectionProps {
  title: string;
  subtitle?: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
  icon?: React.ReactNode;
}

/**
 * CollapsibleSection — reusable accordion card. Tokenised, theme-aware.
 */
const CollapsibleSection: React.FC<CollapsibleSectionProps> = ({
  title,
  subtitle,
  defaultOpen = false,
  children,
  icon,
}) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className="card overflow-hidden">
      <button type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-5 lg:px-6 py-4 flex items-center justify-between gap-4 hover:bg-bg-soft transition-colors duration-fast group"
        aria-expanded={isOpen}
      >
        <div className="flex items-center gap-3 text-left flex-1 min-w-0">
          {icon && <div className="flex-shrink-0 text-accent">{icon}</div>}
          <div className="min-w-0">
            <h3
              className="text-base font-semibold text-text group-hover:text-accent transition-colors duration-fast tracking-tight"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {title}
            </h3>
            {subtitle && <p className="text-sm text-text-muted mt-0.5">{subtitle}</p>}
          </div>
        </div>
        <span
          className={`material-symbols-outlined flex-shrink-0 text-text-faint group-hover:text-accent transition-all duration-base ${
            isOpen ? 'rotate-180' : ''
          }`}
        >
          expand_more
        </span>
      </button>

      <div
        style={{
          maxHeight: isOpen ? '4000px' : '0px',
          transition: 'max-height 0.4s var(--ease-in-out), opacity 0.3s var(--ease-out)',
          overflow: 'hidden',
          opacity: isOpen ? 1 : 0,
        }}
      >
        <div className="p-5 lg:p-6 bg-bg-soft border-t border-border space-y-6">{children}</div>
      </div>
    </div>
  );
};

export default CollapsibleSection;
