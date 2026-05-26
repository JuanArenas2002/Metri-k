import type { Config } from 'tailwindcss';
import forms from '@tailwindcss/forms';
import containerQueries from '@tailwindcss/container-queries';

/**
 * Tailwind config — mapped 1:1 to CSS variables in src/styles/tokens.css.
 *
 * Theme switching is handled by [data-theme] attribute on <html>, so every
 * token automatically swaps between light and dark — no `dark:` prefixes needed.
 */
const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx,js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Backgrounds
        bg:                'var(--color-bg)',
        'bg-soft':         'var(--color-bg-soft)',
        surface:           'var(--color-surface)',
        'surface-soft':    'var(--color-surface-soft)',
        'surface-overlay': 'var(--color-surface-overlay)',

        // Text
        text:              'var(--color-text)',
        'text-soft':       'var(--color-text-soft)',
        'text-muted':      'var(--color-text-muted)',
        'text-faint':      'var(--color-text-faint)',
        'text-on-accent':  'var(--color-text-on-accent)',

        // Borders
        border:            'var(--color-border)',
        'border-strong':   'var(--color-border-strong)',
        'border-subtle':   'var(--color-border-subtle)',

        // Accent
        accent:            'var(--color-accent)',
        'accent-hover':    'var(--color-accent-hover)',
        'accent-active':   'var(--color-accent-active)',
        'accent-soft':     'var(--color-accent-soft)',
        'accent-soft-hover':'var(--color-accent-soft-hover)',
        'accent-fg':       'var(--color-accent-fg)',

        // Semantic
        success:           'var(--color-success)',
        'success-soft':    'var(--color-success-soft)',
        'success-fg':      'var(--color-success-fg)',

        warning:           'var(--color-warning)',
        'warning-soft':    'var(--color-warning-soft)',
        'warning-fg':      'var(--color-warning-fg)',

        danger:            'var(--color-danger)',
        'danger-soft':     'var(--color-danger-soft)',
        'danger-fg':       'var(--color-danger-fg)',

        info:              'var(--color-info)',
        'info-soft':       'var(--color-info-soft)',
        'info-fg':         'var(--color-info-fg)',

        // Charts (also accessible via data-* in components)
        'chart-1':         'var(--chart-1)',
        'chart-2':         'var(--chart-2)',
        'chart-3':         'var(--chart-3)',
        'chart-4':         'var(--chart-4)',
        'chart-5':         'var(--chart-5)',
        'chart-6':         'var(--chart-6)',
        'chart-7':         'var(--chart-7)',
        'chart-8':         'var(--chart-8)',
      },
      fontFamily: {
        display: ['var(--font-display)'],
        body:    ['var(--font-body)'],
        mono:    ['var(--font-mono)'],
        sans:    ['var(--font-body)'],
      },
      fontSize: {
        '2xs':  'var(--text-2xs)',
        xs:     'var(--text-xs)',
        sm:     'var(--text-sm)',
        base:   'var(--text-base)',
        md:     'var(--text-md)',
        lg:     'var(--text-lg)',
        xl:     'var(--text-xl)',
        '2xl':  'var(--text-2xl)',
        '3xl':  'var(--text-3xl)',
        '4xl':  'var(--text-4xl)',
        '5xl':  'var(--text-5xl)',
      },
      fontWeight: {
        light:    'var(--weight-light)',
        normal:   'var(--weight-regular)',
        medium:   'var(--weight-medium)',
        semibold: 'var(--weight-semi)',
        bold:     'var(--weight-bold)',
      },
      lineHeight: {
        tight:   'var(--leading-tight)',
        snug:    'var(--leading-snug)',
        normal:  'var(--leading-normal)',
        relaxed: 'var(--leading-relaxed)',
      },
      letterSpacing: {
        tight:     'var(--tracking-tight)',
        snug:      'var(--tracking-snug)',
        normal:    'var(--tracking-normal)',
        wide:      'var(--tracking-wide)',
        uppercase: 'var(--tracking-uppercase)',
      },
      spacing: {
        '0':    'var(--space-0)',
        'px':   'var(--space-px)',
        '0.5':  'var(--space-0_5)',
        '1':    'var(--space-1)',
        '1.5':  'var(--space-1_5)',
        '2':    'var(--space-2)',
        '2.5':  'var(--space-2_5)',
        '3':    'var(--space-3)',
        '4':    'var(--space-4)',
        '5':    'var(--space-5)',
        '6':    'var(--space-6)',
        '7':    'var(--space-7)',
        '8':    'var(--space-8)',
        '10':   'var(--space-10)',
        '12':   'var(--space-12)',
        '16':   'var(--space-16)',
        '20':   'var(--space-20)',
      },
      borderRadius: {
        none: 'var(--radius-none)',
        xs:   'var(--radius-xs)',
        sm:   'var(--radius-sm)',
        DEFAULT: 'var(--radius-md)',
        md:   'var(--radius-md)',
        lg:   'var(--radius-lg)',
        xl:   'var(--radius-xl)',
        '2xl':'var(--radius-2xl)',
        full: 'var(--radius-full)',
      },
      boxShadow: {
        xs:    'var(--shadow-xs)',
        sm:    'var(--shadow-sm)',
        DEFAULT: 'var(--shadow-sm)',
        md:    'var(--shadow-md)',
        lg:    'var(--shadow-lg)',
        xl:    'var(--shadow-xl)',
        ring:  'var(--shadow-ring)',
        focus: 'var(--shadow-focus)',
      },
      transitionTimingFunction: {
        'out-soft': 'var(--ease-out)',
        'in-out-soft': 'var(--ease-in-out)',
        spring: 'var(--ease-spring)',
      },
      transitionDuration: {
        fast:   'var(--duration-fast)',
        base:   'var(--duration-base)',
        slow:   'var(--duration-slow)',
        slower: 'var(--duration-slower)',
      },
      zIndex: {
        base:    'var(--z-base)',
        raised:  'var(--z-raised)',
        sticky:  'var(--z-sticky)',
        overlay: 'var(--z-overlay)',
        drawer:  'var(--z-drawer)',
        header:  'var(--z-header)',
        sidebar: 'var(--z-sidebar)',
        modal:   'var(--z-modal)',
        toast:   'var(--z-toast)',
      },
      maxWidth: {
        content: 'var(--layout-content-max)',
      },
    },
  },
  plugins: [forms, containerQueries],
};

export default config;
