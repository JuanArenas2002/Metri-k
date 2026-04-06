import React, { useEffect, useRef } from 'react';
import { ICONS } from '../../constants';

interface HeaderProps {
  title: string;
  onMenuClick?: () => void;
  onSearch?: (query: string) => void;
  userAvatar?: string;
}

const Header: React.FC<HeaderProps> = ({ title, onMenuClick, onSearch, userAvatar }) => {
  const [searchQuery, setSearchQuery] = React.useState('');
  const headerRef = useRef<HTMLElement>(null);

  // Publish the real header height as a CSS variable so Drawer can consume it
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
    <header ref={headerRef} className="sticky top-0 z-[60] bg-white/90 backdrop-blur-md shadow-[0_4px_24px_-4px_rgba(0,36,66,0.08)] px-4 sm:px-6 lg:px-8 py-3 w-full">
      <div className="flex items-center gap-3">

        {/* Hamburger — mobile only */}
        <button
          onClick={onMenuClick}
          className="lg:hidden flex items-center justify-center w-9 h-9 rounded-lg text-slate-500 hover:bg-slate-100 transition-colors flex-shrink-0"
          aria-label="Abrir menú"
        >
          <span className="material-symbols-outlined text-[22px]">{ICONS.MENU}</span>
        </button>

        {/* Title */}
        <h2 className="text-[#002442] font-headline font-bold text-base sm:text-lg truncate flex-1 min-w-0">
          {title}
        </h2>

        {/* Right actions */}
        <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
          {/* Search — hidden on smallest screens */}
          <div className="relative hidden md:block">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm pointer-events-none">
              {ICONS.SEARCH}
            </span>
            <input
              type="text"
              placeholder="Buscar"
              value={searchQuery}
              onChange={handleSearchChange}
              className="bg-slate-100 border-none rounded-full px-4 py-1.5 text-sm w-48 lg:w-64 focus:ring-2 focus:ring-blue-400 pl-9 outline-none transition-all"
            />
          </div>

          <button className="text-slate-500 hover:text-blue-600 transition-colors">
            <span className="material-symbols-outlined text-[22px]">{ICONS.NOTIFICATIONS}</span>
          </button>

          <button className="text-slate-500 hover:text-blue-600 transition-colors hidden sm:block">
            <span className="material-symbols-outlined text-[22px]">{ICONS.HELP}</span>
          </button>

          <div className="h-8 w-8 rounded-full bg-blue-600 overflow-hidden flex-shrink-0">
            {userAvatar ? (
              <img src={userAvatar} alt="User profile" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-blue-600 to-blue-800 flex items-center justify-center text-white text-xs font-bold">
                U
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
