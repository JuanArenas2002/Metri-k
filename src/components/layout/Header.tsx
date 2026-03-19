import React from 'react';
import { ICONS } from '../../constants';

interface HeaderProps {
  title: string;
  onSearch?: (query: string) => void;
  userAvatar?: string;
}

/**
 * Header Component
 * Top navigation bar with title, search, notifications, help and user avatar
 */
const Header: React.FC<HeaderProps> = ({
  title,
  onSearch,
  userAvatar,
}) => {
  const [searchQuery, setSearchQuery] = React.useState('');

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value;
    setSearchQuery(query);
    onSearch?.(query);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md shadow-[0_12px_32px_-4px_rgba(0,36,66,0.06)] px-8 py-4 w-full">
      <div className="flex justify-between items-center">
        {/* Left Section - Title */}
        <div className="flex items-center gap-6 min-w-0">
          <h2 className="text-[#002442] font-headline font-bold text-lg truncate">{title}</h2>
        </div>

        {/* Right Section - Search, Notifications, Help, Avatar */}
        <div className="flex items-center gap-4">
          {/* Search Input */}
          <div className="relative group hidden sm:block">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm pointer-events-none">
              {ICONS.SEARCH}
            </span>
            <input
              type="text"
              placeholder="Buscar"
              value={searchQuery}
              onChange={handleSearchChange}
              className="bg-surface-container-low border-none rounded-full px-4 py-1.5 text-sm w-64 focus:ring-1 focus:ring-primary pl-9 outline-none transition-all"
            />
          </div>

          {/* Notifications Button */}
          <button className="text-on-surface-variant hover:text-primary transition-colors">
            <span className="material-symbols-outlined">{ICONS.NOTIFICATIONS}</span>
          </button>

          {/* Help Button */}
          <button className="text-on-surface-variant hover:text-primary transition-colors hidden sm:block">
            <span className="material-symbols-outlined">{ICONS.HELP}</span>
          </button>

          {/* User Avatar */}
          <div className="h-8 w-8 rounded-full bg-secondary-container overflow-hidden">
            {userAvatar ? (
              <img
                src={userAvatar}
                alt="User profile"
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white text-xs font-bold">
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
