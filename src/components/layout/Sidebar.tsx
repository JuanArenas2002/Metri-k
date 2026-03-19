import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { SIDEBAR_ITEMS, ICONS } from '../../constants';
import type { User } from '../../types';

interface SidebarProps {
  user?: User;
}

/**
 * Sidebar Component
 * Main navigation sidebar with collapsible functionality
 * Uses React Router for navigation
 * Design matches investigador.html & grupos.html
 */
const Sidebar: React.FC<SidebarProps> = ({
  user,
}) => {
  const [isCollapsed, setIsCollapsed] = useState(false);

  const handleToggle = () => {
    setIsCollapsed(!isCollapsed);
    // Toggle backdrop/overlay on mobile
    document.body.classList.toggle('sidebar-open');
    if (!isCollapsed) {
      document.body.classList.add('sidebar-collapsed');
    } else {
      document.body.classList.remove('sidebar-collapsed');
    }
  };

  return (
    <aside
      id="sidebar"
      className="fixed left-0 top-0 h-full w-64 bg-white border-r border-slate-200 flex flex-col z-50 overflow-y-auto duration-250 -translate-x-full lg:translate-x-0"
    >
      {/* Logo Section */}
      <div className="p-6 flex items-center justify-between gap-2 sidebar-header">
        <div className="flex items-center gap-2">
          <img
            alt="Logo de Metri-k"
            className="w-10 h-10 object-contain flex-shrink-0"
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuBlXT4mAa_5uAtGo4nlW2_4XCx688WCbYSv3IGnw4JUo8WvJ1npOv7IhAnEn38RSAIBxUyc2NVTvCq0Rg7K0V5mM0J3lYrO14cUxexgGnSJZMyN6660BIs5OctirllY9fsvNH5GmBiW5H6lECK7iKxYosUY7LdWvJXyPruwLODQJPXNADH6WV_HdPLWldlLy6WsOy3mCfJfAwUhXoOGeMBiV7omRfW1qbYfY_LYr0ilA16UzMxNDgdRrHiYGkNXStgXsyduNeDmzFcI"
          />
          <span className="text-xl font-extrabold tracking-tight text-slate-800 font-plus sidebar-logo-text">
            METRI-K
          </span>
        </div>
        <button
          onClick={handleToggle}
          className="p-1.5 hover:bg-slate-200 active:scale-95 rounded-lg transition-all text-slate-500 flex-shrink-0"
          id="sidebarToggle"
        >
          <span className="material-symbols-outlined text-[22px]">{ICONS.MENU_OPEN}</span>
        </button>
      </div>

      {/* Navigation Menu */}
      <nav className="mt-4 px-4 space-y-1 flex-1">
        {SIDEBAR_ITEMS.map((item) => (
          <NavLink
            key={item.id}
            to={item.href}
            className={({ isActive }) =>
              `sidebar-item flex items-center gap-3 px-3 py-3 rounded-lg ${isActive ? 'active' : ''}`
            }
          >
            <span className="material-symbols-outlined text-[22px] flex-shrink-0">{item.icon}</span>
            <span className="text-sm font-medium sidebar-text">{item.label}</span>
          </NavLink>
        ))}
      </nav>

      {/* User Profile Section */}
      {user && (
        <div className="p-4 border-t border-slate-100 bg-white">
          <div className="flex items-center gap-3 p-2 sidebar-user-container">
            {user.avatar ? (
              <img
                src={user.avatar}
                alt={user.username}
                className="w-10 h-10 rounded-full border border-slate-200 flex-shrink-0 object-cover"
              />
            ) : (
              <div className="w-10 h-10 rounded-full bg-slate-300 border border-slate-400 flex-shrink-0 flex items-center justify-center text-white">
                {user.username.charAt(0).toUpperCase()}
              </div>
            )}
            <div className="overflow-hidden sidebar-user-details">
              <p className="text-xs font-bold truncate text-slate-800">{user.username}</p>
              <p className="text-[10px] text-slate-500">{user.role}/{user.institution}</p>
            </div>
            <span className="material-symbols-outlined text-slate-400 text-sm ml-auto sidebar-user-arrow">
              {ICONS.KEYBOARD_ARROW_DOWN}
            </span>
          </div>
        </div>
      )}
    </aside>
  );
};

export default Sidebar;
