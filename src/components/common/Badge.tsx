import React from 'react';

interface BadgeProps {
  text: string;
  variant?: 'default' | 'success' | 'warning' | 'error' | 'info';
  size?: 'small' | 'medium';
  className?: string;
  icon?: string;
}

const VARIANT_STYLES: Record<string, { bg: string; color: string; border: string }> = {
  default: { bg: 'rgba(30,64,175,0.07)',   color: '#1E40AF', border: 'rgba(30,64,175,0.15)' },
  success: { bg: 'rgba(22,163,74,0.08)',   color: '#15803D', border: 'rgba(22,163,74,0.20)' },
  warning: { bg: 'rgba(217,119,6,0.08)',   color: '#B45309', border: 'rgba(217,119,6,0.20)' },
  error:   { bg: 'rgba(220,38,38,0.07)',   color: '#B91C1C', border: 'rgba(220,38,38,0.15)' },
  info:    { bg: 'rgba(6,182,212,0.07)',   color: '#0E7490', border: 'rgba(6,182,212,0.15)' },
};

const Badge: React.FC<BadgeProps> = ({
  text,
  variant = 'default',
  size = 'medium',
  icon,
  className,
}) => {
  const { bg, color, border } = VARIANT_STYLES[variant];
  const padding = size === 'small' ? '2px 8px' : '4px 12px';
  const fontSize = size === 'small' ? '10px' : '11px';

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full font-semibold cursor-default transition-all duration-150 hover:opacity-80 ${className ?? ''}`}
      style={{
        background: bg,
        color,
        border: `1px solid ${border}`,
        padding,
        fontSize,
        letterSpacing: '0.01em',
      }}
    >
      {icon && (
        <span
          className="material-symbols-outlined align-middle"
          style={{ fontSize: size === 'small' ? '12px' : '13px', color }}
        >
          {icon}
        </span>
      )}
      {text}
    </span>
  );
};

export default Badge;
