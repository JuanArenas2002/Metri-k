import React, { useEffect, useRef, useState } from 'react';
import { ICONS } from '../../constants';
import { useTheme } from '../../hooks/useTheme';

interface HeaderProps {
  title: string;
  onMenuClick?: () => void;
  onSearch?: (query: string) => void;
  userAvatar?: string;
}

/* ── Theme Toggle ───────────────────────────────────────────────────── */

const ThemeToggle: React.FC = () => {
  const { theme, toggle } = useTheme();
  const isDark = theme === 'dark';
  return (
    <button
      onClick={toggle}
      className="btn btn-ghost btn-icon"
      aria-label={isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
      title={isDark ? 'Modo claro' : 'Modo oscuro'}
    >
      <span className="material-symbols-outlined text-[18px]">
        {isDark ? 'light_mode' : 'dark_mode'}
      </span>
    </button>
  );
};

/* ── Header ─────────────────────────────────────────────────────────── */

const Header: React.FC<HeaderProps> = ({ title, onMenuClick, onSearch, userAvatar }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [hasNotification] = useState(true);
  const headerRef = useRef<HTMLElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Expose header height for sticky-offset consumers (e.g., drawers)
  useEffect(() => {
    const publish = () => {
      const h = headerRef.current;
      if (h) {
        document.documentElement.style.setProperty(
          '--header-height',
          `${Math.ceil(h.getBoundingClientRect().height)}px`,
        );
      }
    };
    publish();
    const ro = new ResizeObserver(publish);
    if (headerRef.current) ro.observe(headerRef.current);
    return () => ro.disconnect();
  }, []);

  // Cmd/Ctrl + K focuses search
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value;
    setSearchQuery(query);
    onSearch?.(query);
  };

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-header w-full bg-surface-overlay border-b border-border backdrop-blur-md backdrop-saturate-150"
    >
      <div
        className="flex items-center gap-2 sm:gap-3 mx-auto max-w-content"
        style={{
          paddingInline: 'var(--layout-content-pad)',
          height: 'var(--layout-header-h)',
        }}
      >
        {/* Mobile hamburger */}
        <button
          onClick={onMenuClick}
          className="btn btn-ghost btn-icon lg:hidden"
          aria-label="Abrir menú"
        >
          <span className="material-symbols-outlined text-[20px]">{ICONS.MENU}</span>
        </button>

        {/* Title */}
        <div className="flex-1 min-w-0 flex items-center gap-2.5">
          <h1
            className="text-[15px] font-semibold tracking-tight text-text truncate"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {title}
          </h1>
        </div>

        {/* Search — Cmd+K style */}
        <div
          className={`relative hidden md:flex items-center transition-[width] duration-base ease-out-soft ${
            searchFocused ? 'w-72 lg:w-96' : 'w-56 lg:w-72'
          }`}
        >
          <span
            className={`material-symbols-outlined absolute left-2.5 top-1/2 -translate-y-1/2 text-[16px] pointer-events-none transition-colors duration-fast ${
              searchFocused ? 'text-text' : 'text-text-faint'
            }`}
          >
            {ICONS.SEARCH}
          </span>
          <input
            ref={searchInputRef}
            type="text"
            placeholder="Buscar…"
            value={searchQuery}
            onChange={handleSearchChange}
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setSearchFocused(false)}
            className={[
              'w-full pl-8 pr-14 py-1.5 text-sm outline-none',
              'bg-bg-soft text-text placeholder:text-text-faint',
              'border border-border rounded-md',
              'transition-colors duration-fast',
              'focus:bg-surface focus:border-accent focus:shadow-focus',
            ].join(' ')}
          />
          {/* kbd hint */}
          {!searchFocused && !searchQuery && (
            <span className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1 pointer-events-none">
              <kbd className="kbd">⌘</kbd>
              <kbd className="kbd">K</kbd>
            </span>
          )}
        </div>

        {/* Right cluster */}
        <div className="flex items-center gap-1 flex-shrink-0">
          {/* Mobile search button */}
          <button
            className="btn btn-ghost btn-icon md:hidden"
            aria-label="Buscar"
          >
            <span className="material-symbols-outlined text-[18px]">{ICONS.SEARCH}</span>
          </button>

          <ThemeToggle />

          {/* Notifications */}
          <button
            className="btn btn-ghost btn-icon relative"
            aria-label="Notificaciones"
          >
            <span className="material-symbols-outlined text-[18px]">
              {ICONS.NOTIFICATIONS}
            </span>
            {hasNotification && (
              <span
                aria-hidden
                className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full pulse-dot bg-accent"
              />
            )}
          </button>

          {/* Help */}
          <button className="btn btn-ghost btn-icon hidden sm:inline-flex" aria-label="Ayuda">
            <span className="material-symbols-outlined text-[18px]">{ICONS.HELP}</span>
          </button>

          {/* Avatar */}
          <button className="btn btn-ghost flex items-center gap-2 pl-1 pr-2 py-1 ml-1">
            <div className="w-6 h-6 rounded-full overflow-hidden flex-shrink-0 ring-1 ring-border">
              {userAvatar ? (
                <img src={userAvatar} alt="Perfil" className="w-full h-full object-cover" />
              ) : (
                <div
                  className="w-full h-full flex items-center justify-center text-[10.5px] font-semibold text-white"
                  style={{
                    background:
                      'linear-gradient(135deg, var(--color-accent) 0%, var(--color-accent-active) 100%)',
                  }}
                >
                  U
                </div>
              )}
            </div>
            <span className="hidden lg:inline text-[13px] text-text-soft">Mi cuenta</span>
            <span className="hidden lg:inline material-symbols-outlined text-[14px] text-text-faint">
              keyboard_arrow_down
            </span>
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
