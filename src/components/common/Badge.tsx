import React from 'react';
import { Badge as MetrikBadge } from '@juanarenas31/metrik-ui';

export type BadgeVariant = 'default' | 'success' | 'warning' | 'error' | 'info' | 'accent' | 'neutral';
export type BadgeSize = 'sm' | 'md';

interface BadgeProps {
  text: string;
  variant?: BadgeVariant;
  size?: BadgeSize;
  icon?: string;
  className?: string;
}

type MetrikTone = 'success' | 'warning' | 'danger' | 'primary' | 'neutral' | 'accent';

/** Maps the app's badge variants onto Metrik UI's semantic tones. */
const VARIANT_TONE: Record<BadgeVariant, MetrikTone> = {
  default: 'neutral',
  neutral: 'neutral',
  accent: 'primary',
  success: 'success',
  warning: 'warning',
  error: 'danger',
  info: 'primary',
};

const Badge: React.FC<BadgeProps> = ({
  text,
  variant = 'default',
  size = 'md',
  icon,
  className,
}) => (
  <MetrikBadge tone={VARIANT_TONE[variant]} size={size} className={className}>
    {icon && (
      <span
        className="material-symbols-outlined text-[1.1em] leading-none"
        style={{ fontVariationSettings: "'FILL' 0, 'wght' 500" }}
      >
        {icon}
      </span>
    )}
    {text}
  </MetrikBadge>
);

export default Badge;
