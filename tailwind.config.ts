import type { Config } from 'tailwindcss';
import metrikPreset from '@juanarenas31/metrik-ui/tailwind-preset';
import forms from '@tailwindcss/forms';
import containerQueries from '@tailwindcss/container-queries';

/**
 * Tailwind config — Metrik UI preset is the source of truth for the semantic
 * design tokens (fg / surface / primary / accent / danger …).
 *
 * The local `theme.extend` below is a temporary migration bridge: it keeps the
 * app's legacy token classes (text / surface-soft / accent-* / chart-* …) and
 * spacing/typography scales alive so un-migrated screens keep rendering while
 * components are moved to Metrik UI. Remove it once migration is complete.
 */
const config: Config = {
  presets: [metrikPreset],
  content: [
    './index.html',
    './src/**/*.{ts,tsx,js,jsx}',
    './node_modules/@juanarenas31/metrik-ui/dist/**/*.js',
  ],
  theme: {
    extend: {
      colors: {
        // ── Migration bridge ──────────────────────────────────────────────
        // Shared semantic keys (bg, surface, surface-muted, border,
        // border-strong, accent, success, danger, warning, ring, fg…) are
        // intentionally NOT defined here so the Metrik UI preset wins and the
        // whole app uses the official palette. Only legacy-exclusive class
        // names survive, remapped onto Metrik tokens, so un-migrated screens
        // keep rendering until they are converted.
        'bg-soft':           'var(--metrik-surface-muted)',
        'surface-soft':      'var(--metrik-surface-muted)',
        'surface-overlay':   'var(--metrik-surface)',

        text:                'var(--metrik-fg)',
        'text-soft':         'var(--metrik-fg-muted)',
        'text-muted':        'var(--metrik-fg-muted)',
        'text-faint':        'var(--metrik-fg-subtle)',
        'text-on-accent':    'var(--metrik-primary-fg)',

        'border-subtle':     'var(--metrik-border)',

        'accent-active':     'var(--metrik-accent-hover)',
        'accent-soft-hover': 'var(--metrik-accent-soft)',

        'success-fg':        'var(--metrik-success)',
        'warning-fg':        'var(--metrik-warning)',
        'danger-fg':         'var(--metrik-danger)',

        info:                'var(--metrik-primary)',
        'info-soft':         'var(--metrik-primary-soft)',
        'info-fg':           'var(--metrik-primary)',

        // Chart palette → mapped onto the Metrik primitive ramps.
        'chart-1': 'var(--metrik-teal-500)',
        'chart-2': 'var(--metrik-coral-500)',
        'chart-3': 'var(--metrik-amber-500)',
        'chart-4': 'var(--metrik-teal-700)',
        'chart-5': 'var(--metrik-coral-700)',
        'chart-6': 'var(--metrik-teal-300)',
        'chart-7': 'var(--metrik-coral-300)',
        'chart-8': 'var(--metrik-slate-500)',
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
