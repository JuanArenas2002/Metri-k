import React, { useState } from 'react';
import { FiChevronDown } from 'react-icons/fi';

interface CollapsibleSectionProps {
  title: string;
  subtitle?: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
  icon?: React.ReactNode;
}

/**
 * CollapsibleSection Component
 * Reusable accordeon-style component with smooth animations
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
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden hover:shadow-md transition-shadow">
      {/* Header Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-6 py-4 flex items-center justify-between gap-4 hover:bg-blue-50 transition-colors group"
      >
        <div className="flex items-center gap-3 text-left flex-1">
          {icon && <div className="flex-shrink-0 text-blue-600">{icon}</div>}
          <div>
            <h3 className="font-bold text-lg text-slate-800 group-hover:text-blue-600 transition-colors">
              {title}
            </h3>
            {subtitle && <p className="text-sm text-slate-500 mt-1">{subtitle}</p>}
          </div>
        </div>
        <FiChevronDown
          size={20}
          className={`flex-shrink-0 text-slate-400 group-hover:text-blue-600 transition-all duration-300 ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      {/* Content - Smooth collapse animation */}
      <div
        style={{
          maxHeight: isOpen ? '3000px' : '0px',
          transition: 'max-height 0.4s ease-in-out, opacity 0.3s ease-in-out',
          overflow: 'hidden',
          opacity: isOpen ? 1 : 0,
        }}
      >
        <div className="p-6 bg-gradient-to-b from-white to-slate-50 space-y-6">
          {children}
        </div>
      </div>
    </div>
  );
};

export default CollapsibleSection;
