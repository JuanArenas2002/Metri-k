import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Input, useTheme } from '@juanarenas31/metrik-ui';
import { ICONS } from '../../constants';
import { useAuth } from '../../auth/AuthProvider';

interface HeaderProps {
  title: string;
  onMenuClick?: () => void;
  onSearch?: (query: string) => void;
  userAvatar?: string;
}

/* ── Theme Toggle ───────────────────────────────────────────────────── */

const ThemeToggle: React.FC = () => {
  const { resolvedTheme, toggleTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';
  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={toggleTheme}
      aria-label={isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
      title={isDark ? 'Modo claro' : 'Modo oscuro'}
    >
      <span className="material-symbols-outlined text-[18px]">
        {isDark ? 'light_mode' : 'dark_mode'}
      </span>
    </Button>
  );
};

/* ── Header ─────────────────────────────────────────────────────────── */

const Header: React.FC<HeaderProps> = ({ title, onMenuClick, onSearch, userAvatar }) => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [hasNotification] = useState(true);

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };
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
      className="sticky top-0 z-sticky w-full h-14 bg-surface/80 border-b border-border backdrop-blur-md backdrop-saturate-150"
    >
      <div className="flex h-full items-center gap-2 sm:gap-3 mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        {/* Mobile hamburger */}
        <Button
          variant="ghost"
          size="icon"
          onClick={onMenuClick}
          className="lg:hidden"
          aria-label="Abrir menú"
        >
          <span className="material-symbols-outlined text-[20px]">{ICONS.MENU}</span>
        </Button>

        {/* Title */}
        <div className="flex-1 min-w-0 flex items-center gap-2.5">
          <h1 className="text-[15px] font-semibold tracking-tight text-fg truncate">{title}</h1>
        </div>

        {/* Search — Cmd+K style */}
        <div
          className={`relative hidden md:flex items-center transition-[width] duration-base ease-metrik ${
            searchFocused ? 'w-72 lg:w-96' : 'w-56 lg:w-72'
          }`}
        >
          <span
            className={`material-symbols-outlined absolute left-2.5 top-1/2 -translate-y-1/2 text-[16px] pointer-events-none z-10 transition-colors duration-fast ${
              searchFocused ? 'text-fg' : 'text-fg-subtle'
            }`}
          >
            {ICONS.SEARCH}
          </span>
          <Input
            ref={searchInputRef}
            type="text"
            size="sm"
            placeholder="Buscar…"
            value={searchQuery}
            onChange={handleSearchChange}
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setSearchFocused(false)}
            className="w-full pl-8 pr-14"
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
          <Button variant="ghost" size="icon" className="md:hidden" aria-label="Buscar">
            <span className="material-symbols-outlined text-[18px]">{ICONS.SEARCH}</span>
          </Button>

          <ThemeToggle />

          {/* Notifications */}
          <Button variant="ghost" size="icon" className="relative" aria-label="Notificaciones">
            <span className="material-symbols-outlined text-[18px]">{ICONS.NOTIFICATIONS}</span>
            {hasNotification && (
              <span
                aria-hidden
                className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full pulse-dot bg-primary"
              />
            )}
          </Button>

          {/* Help */}
          <Button variant="ghost" size="icon" className="hidden sm:inline-flex" aria-label="Ayuda">
            <span className="material-symbols-outlined text-[18px]">{ICONS.HELP}</span>
          </Button>

          {/* Avatar + cuenta */}
          <span className="flex items-center gap-2 pl-1 pr-1 ml-1">
            <span className="w-6 h-6 rounded-full overflow-hidden flex-shrink-0 ring-1 ring-border">
              {userAvatar ? (
                <img src={userAvatar} alt="Perfil" className="w-full h-full object-cover" />
              ) : (
                <span className="w-full h-full flex items-center justify-center text-[10.5px] font-semibold text-primary-fg bg-gradient-to-br from-primary to-primary-hover">
                  {user?.full_name?.[0]?.toUpperCase() ?? 'U'}
                </span>
              )}
            </span>
            <span className="hidden lg:inline text-[13px] text-fg-muted truncate max-w-[10rem]">
              {user?.full_name ?? 'Mi cuenta'}
            </span>
          </span>

          {/* Cerrar sesión */}
          <Button
            variant="ghost"
            size="icon"
            onClick={handleLogout}
            aria-label="Cerrar sesión"
            title="Cerrar sesión"
          >
            <span className="material-symbols-outlined text-[18px]">logout</span>
          </Button>
        </div>
      </div>
    </header>
  );
};

export default Header;
