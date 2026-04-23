import React, { useEffect, useRef, useState } from 'react';
import { ICONS } from '../../constants';

interface HeaderProps {
  title: string;
  onMenuClick?: () => void;
  onSearch?: (query: string) => void;
  userAvatar?: string;
}

const Header: React.FC<HeaderProps> = ({ title, onMenuClick, onSearch, userAvatar }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [hasNotification] = useState(true);
  const headerRef = useRef<HTMLElement>(null);

  // Publish real header height as CSS variable for Drawer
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

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value;
    setSearchQuery(query);
    onSearch?.(query);
  };

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-[50] w-full"
      style={{
        background: 'rgba(240, 245, 255, 0.85)',
        backdropFilter: 'blur(20px) saturate(180%)',
        WebkitBackdropFilter: 'blur(20px) saturate(180%)',
        borderBottom: '1px solid rgba(203, 213, 225, 0.6)',
        boxShadow: '0 2px 20px -4px rgba(15, 23, 42, 0.06), 0 1px 0 rgba(255,255,255,0.8) inset',
      }}
    >
      <div className="flex items-center gap-3 px-4 sm:px-6 lg:px-8 py-3">

        {/* Hamburger — mobile only */}
        <button
          onClick={onMenuClick}
          className="lg:hidden flex items-center justify-center w-9 h-9 rounded-xl transition-all duration-200 cursor-pointer flex-shrink-0 text-slate-500 hover:text-slate-800 hover:bg-white/80"
          aria-label="Abrir menú"
          style={{ boxShadow: '0 1px 4px rgba(15,23,42,0.08)' }}
        >
          <span className="material-symbols-outlined text-[20px]">{ICONS.MENU}</span>
        </button>

        {/* Page Title */}
        <div className="flex-1 min-w-0 flex items-center gap-2.5">
          {/* Accent bar */}
          <span
            className="hidden sm:block w-1 h-5 rounded-full flex-shrink-0"
            style={{ background: 'linear-gradient(180deg, #3B82F6 0%, #1E40AF 100%)' }}
          />
          <h2
            className="text-[15px] sm:text-[16px] font-semibold truncate"
            style={{ fontFamily: "'Fira Code', monospace", color: '#1E3A8A', letterSpacing: '-0.01em' }}
          >
            {title}
          </h2>
        </div>

        {/* Right actions */}
        <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">

          {/* Search bar */}
          <div
            className={`relative hidden md:flex items-center transition-all duration-300 ${
              searchFocused ? 'w-64 lg:w-80' : 'w-44 lg:w-56'
            }`}
          >
            <span
              className={`material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[18px] pointer-events-none transition-colors duration-200 ${
                searchFocused ? 'text-blue-500' : 'text-slate-400'
              }`}
            >
              {ICONS.SEARCH}
            </span>
            <input
              type="text"
              placeholder="Buscar..."
              value={searchQuery}
              onChange={handleSearchChange}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setSearchFocused(false)}
              className="w-full pl-9 pr-4 py-2 text-[13px] rounded-xl outline-none transition-all duration-200"
              style={{
                background: searchFocused ? 'rgba(255,255,255,0.95)' : 'rgba(255,255,255,0.65)',
                border: searchFocused
                  ? '1.5px solid rgba(59,130,246,0.5)'
                  : '1.5px solid rgba(203,213,225,0.7)',
                boxShadow: searchFocused
                  ? '0 0 0 3px rgba(59,130,246,0.1), 0 2px 8px rgba(15,23,42,0.06)'
                  : '0 1px 4px rgba(15,23,42,0.04)',
                color: '#0F172A',
              }}
            />
          </div>

          {/* Notifications */}
          <button
            className="relative flex items-center justify-center w-9 h-9 rounded-xl transition-all duration-200 cursor-pointer text-slate-500 hover:text-blue-600 hover:bg-white/80"
            aria-label="Notificaciones"
            style={{ boxShadow: '0 1px 4px rgba(15,23,42,0.06)' }}
          >
            <span className="material-symbols-outlined text-[20px]">{ICONS.NOTIFICATIONS}</span>
            {hasNotification && (
              <span
                className="absolute top-2 right-2 w-2 h-2 rounded-full pulse-dot"
                style={{ background: '#F59E0B', boxShadow: '0 0 6px rgba(245,158,11,0.6)' }}
              />
            )}
          </button>

          {/* Help */}
          <button
            className="hidden sm:flex items-center justify-center w-9 h-9 rounded-xl transition-all duration-200 cursor-pointer text-slate-500 hover:text-blue-600 hover:bg-white/80"
            aria-label="Ayuda"
            style={{ boxShadow: '0 1px 4px rgba(15,23,42,0.06)' }}
          >
            <span className="material-symbols-outlined text-[20px]">{ICONS.HELP}</span>
          </button>

          {/* Divider */}
          <div className="hidden sm:block w-px h-6 bg-slate-200 mx-1" />

          {/* Avatar */}
          <button
            className="flex items-center gap-2 rounded-xl px-1.5 py-1 transition-all duration-200 cursor-pointer hover:bg-white/80 group"
            style={{ boxShadow: '0 1px 4px rgba(15,23,42,0.06)' }}
          >
            <div
              className="w-7 h-7 rounded-lg overflow-hidden flex-shrink-0"
              style={{ boxShadow: '0 0 0 2px rgba(59,130,246,0.25)' }}
            >
              {userAvatar ? (
                <img src={userAvatar} alt="Perfil" className="w-full h-full object-cover" />
              ) : (
                <div
                  className="w-full h-full flex items-center justify-center text-white text-[11px] font-bold"
                  style={{ background: 'linear-gradient(135deg, #3B82F6 0%, #1D4ED8 100%)' }}
                >
                  U
                </div>
              )}
            </div>
            {/* Optional: show username on larger screens */}
            <span className="hidden lg:block text-[12px] font-medium text-slate-600 group-hover:text-slate-900 transition-colors">
              Mi cuenta
            </span>
            <span className="hidden lg:block material-symbols-outlined text-[14px] text-slate-400 group-hover:text-slate-600 transition-colors">
              keyboard_arrow_down
            </span>
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
