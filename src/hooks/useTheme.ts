import { useCallback, useEffect, useState } from 'react';

export type Theme = 'light' | 'dark';
export type ThemePreference = Theme | 'system';

const STORAGE_KEY = 'metrik-theme';

function getSystemTheme(): Theme {
  if (typeof window === 'undefined') return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function getStoredPreference(): ThemePreference {
  if (typeof window === 'undefined') return 'system';
  try {
    const v = window.localStorage.getItem(STORAGE_KEY);
    if (v === 'light' || v === 'dark') return v;
  } catch {
    /* ignore */
  }
  return 'system';
}

function resolveTheme(pref: ThemePreference): Theme {
  return pref === 'system' ? getSystemTheme() : pref;
}

function applyTheme(theme: Theme) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.setAttribute('data-theme', theme);
  // Mirror to Metrik UI's `.dark` class mechanism so library components
  // (which key off `.dark`) switch in sync. Migration bridge.
  root.classList.toggle('dark', theme === 'dark');
  root.classList.toggle('light', theme === 'light');
}

/**
 * useTheme — reads/writes theme preference and applies it to <html data-theme>.
 *
 * The initial value is already set by the bootstrap script in index.html
 * (to avoid flash). This hook keeps React state in sync and exposes setters.
 */
export function useTheme() {
  const [preference, setPreference] = useState<ThemePreference>(() => getStoredPreference());
  const [theme, setTheme] = useState<Theme>(() => resolveTheme(getStoredPreference()));

  // React to system changes when preference is 'system'
  useEffect(() => {
    if (preference !== 'system') return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e: MediaQueryListEvent) => {
      const next: Theme = e.matches ? 'dark' : 'light';
      setTheme(next);
      applyTheme(next);
    };
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, [preference]);

  // Sync DOM when theme changes
  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  const setPref = useCallback((next: ThemePreference) => {
    setPreference(next);
    try {
      if (next === 'system') window.localStorage.removeItem(STORAGE_KEY);
      else window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* ignore */
    }
    setTheme(resolveTheme(next));
  }, []);

  const toggle = useCallback(() => {
    setPref(theme === 'dark' ? 'light' : 'dark');
  }, [theme, setPref]);

  return { theme, preference, setPreference: setPref, toggle };
}
