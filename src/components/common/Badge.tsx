import React from 'react';

export type BadgeVariant = 'default' | 'success' | 'warning' | 'error' | 'info' | 'accent' | 'neutral';
export type BadgeSize = 'sm' | 'md';

interface BadgeProps {
  text: string;
  variant?: BadgeVariant;
  size?: BadgeSize;
  icon?: string;
  className?: string;
}

/**
 * Variant → CSS variables. Editing the token recolours every badge of that variant.
 */
const VARIANT_TOKENS: Record<BadgeVariant, { bg: string; fg: string; ring?: string }> = {
  default: { bg: 'var(--color-bg-soft)',       fg: 'var(--color-text-soft)',   ring: 'var(--color-border)' },
  neutral: { bg: 'var(--color-bg-soft)',       fg: 'var(--color-text-muted)',  ring: 'var(--color-border)' },
  accent:  { bg: 'var(--color-accent-soft)',   fg: 'var(--color-accent)' },
  success: { bg: 'var(--color-success-soft)',  fg: 'var(--color-success-fg)' },
  warning: { bg: 'var(--color-warning-soft)',  fg: 'var(--color-warning-fg)' },
  error:   { bg: 'var(--color-danger-soft)',   fg: 'var(--color-danger-fg)' },
  info:    { bg: 'var(--color-info-soft)',     fg: 'var(--color-info-fg)' },
};

const SIZE_STYLES: Record<BadgeSize, { padding: string; fontSize: string; iconSize: string; gap: string }> = {
  sm: { padding: '2px 6px',  fontSize: '10.5px', iconSize: '12px', gap: '3px' },
  md: { padding: '3px 9px',  fontSize: '11.5px', iconSize: '13px', gap: '4px' },
};

const Badge: React.FC<BadgeProps> = ({
  text,
  variant = 'default',
  size = 'md',
  icon,
  className = '',
}) => {
  const { bg, fg, ring } = VARIANT_TOKENS[variant];
  const { padding, fontSize, iconSize, gap } = SIZE_STYLES[size];

  return (
    <span
      className={`inline-flex items-center font-medium rounded-full leading-none align-middle ${className}`}
      style={{
        background: bg,
        color: fg,
        padding,
        fontSize,
        gap,
        boxShadow: ring ? `inset 0 0 0 1px ${ring}` : undefined,
        letterSpacing: '0.005em',
      }}
    >
      {icon && (
        <span
          className="material-symbols-outlined flex-shrink-0"
          style={{ fontSize: iconSize, color: fg, fontVariationSettings: "'FILL' 0, 'wght' 500" }}
        >
          {icon}
        </span>
      )}
      {text}
    </span>
  );
};

export default Badge;
