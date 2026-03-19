import React from 'react';

interface BadgeProps {
  text: string;
  variant?: 'default' | 'success' | 'warning' | 'error' | 'info';
  size?: 'small' | 'medium';
  className?: string;
  icon?: string;
}

const VARIANT_STYLES = {
  default: 'bg-blue-50/50 text-secondary border-blue-100/50 hover:bg-blue-100',
  success: 'bg-green-50/50 text-green-700 border-green-100/50 hover:bg-green-100',
  warning: 'bg-yellow-50/50 text-yellow-700 border-yellow-100/50 hover:bg-yellow-100',
  error: 'bg-red-50/50 text-red-700 border-red-100/50 hover:bg-red-100',
  info: 'bg-cyan-50/50 text-cyan-700 border-cyan-100/50 hover:bg-cyan-100',
};

/**
 * Badge Component
 * Displays a small label/tag for categorization
 * Used for research lines, categories, and status indicators
 */
const Badge: React.FC<BadgeProps> = ({
  text,
  variant = 'default',
  size = 'medium',
  icon,
  className,
}) => {
  const baseStyles = 'font-semibold rounded-full border hover:shadow-sm transition-all cursor-default';
  const sizeStyles = size === 'small' ? 'px-2 py-1 text-[10px]' : 'px-4 py-1.5 text-xs';
  const variantStyles = VARIANT_STYLES[variant];

  return (
    <span className={`${baseStyles} ${sizeStyles} ${variantStyles} ${className}`}>
      {icon && <span className="material-symbols-outlined text-sm mr-1 align-middle">{icon}</span>}
      {text}
    </span>
  );
};

export default Badge;
