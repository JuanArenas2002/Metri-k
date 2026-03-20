import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { SIDEBAR_ITEMS, ICONS } from '../../constants';
import type { User } from '../../types';

interface SidebarProps {
  user?: User;
  isOpen?: boolean;     // Mobile: controlled from App
  onClose?: () => void; // Mobile: close callback
}

const Sidebar: React.FC<SidebarProps> = ({ user, isOpen = false, onClose }) => {
  const [isCollapsed, setIsCollapsed] = useState(false);

  const toggleCollapse = () => {
    const next = !isCollapsed;
    setIsCollapsed(next);
    if (next) {
      document.body.classList.add('sidebar-collapsed');
    } else {
      document.body.classList.remove('sidebar-collapsed');
    }
  };

  return (
    <>
      {/* Mobile backdrop — dims content, click to close */}
      <div
        className={`fixed inset-0 z-[49] bg-black/40 lg:hidden transition-opacity duration-300 ${
          isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        onClick={onClose}
      />

      <aside
        className={`
          fixed left-0 top-0 h-full bg-white border-r border-slate-200
          flex flex-col z-[50] overflow-y-auto
          transition-all duration-300 ease-in-out
          ${isCollapsed ? 'w-[72px]' : 'w-64'}
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
          lg:translate-x-0
        `}
      >
        {/* Logo + toggles */}
        <div className="flex items-center gap-2 px-4 py-4 border-b border-slate-100 flex-shrink-0">
          <img
            alt="Logo de Metri-k"
            className="w-8 h-8 object-contain flex-shrink-0"
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuBlXT4mAa_5uAtGo4nlW2_4XCx688WCbYSv3IGnw4JUo8WvJ1npOv7IhAnEn38RSAIBxUyc2NVTvCq0Rg7K0V5mM0J3lYrO14cUxexgGnSJZMyN6660BIs5OctirllY9fsvNH5GmBiW5H6lECK7iKxYosUY7LdWvJXyPruwLODQJPXNADH6WV_HdPLWldlLy6WsOy3mCfJfAwUhXoOGeMBiV7omRfW1qbYfY_LYr0ilA16UzMxNDgdRrHiYGkNXStgXsyduNeDmzFcI"
          />
          {!isCollapsed && (
            <span className="text-base font-extrabold tracking-tight text-slate-800 truncate flex-1">
              METRI-K
            </span>
          )}

          {/* Desktop collapse */}
          <button
            onClick={toggleCollapse}
            className={`hidden lg:flex items-center justify-center w-7 h-7 rounded-lg hover:bg-slate-100 transition-colors text-slate-400 flex-shrink-0 ${
              isCollapsed ? 'mx-auto' : 'ml-auto'
            }`}
            title={isCollapsed ? 'Expandir' : 'Colapsar'}
          >
            <span className="material-symbols-outlined text-[18px]">
              {isCollapsed ? ICONS.MENU : ICONS.MENU_OPEN}
            </span>
          </button>

          {/* Mobile close */}
          <button
            onClick={onClose}
            className="lg:hidden flex items-center justify-center w-7 h-7 rounded-lg hover:bg-slate-100 transition-colors text-slate-400 flex-shrink-0 ml-auto"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-2 py-3 space-y-0.5">
          {SIDEBAR_ITEMS.map((item) => (
            <NavLink
              key={item.id}
              to={item.href}
              title={isCollapsed ? item.label : undefined}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-150 text-slate-500
                ${isCollapsed ? 'justify-center' : ''}
                ${isActive
                  ? 'bg-blue-50 text-blue-700 font-semibold'
                  : 'hover:bg-slate-50 hover:text-slate-700'}`
              }
            >
              <span className="material-symbols-outlined text-[21px] flex-shrink-0">{item.icon}</span>
              {!isCollapsed && (
                <span className="text-sm font-medium truncate">{item.label}</span>
              )}
            </NavLink>
          ))}
        </nav>

        {/* User profile */}
        {user && (
          <div className="p-3 border-t border-slate-100 flex-shrink-0">
            <div className={`flex items-center gap-3 p-2 rounded-lg hover:bg-slate-50 transition-colors ${
              isCollapsed ? 'justify-center' : ''
            }`}>
              {user.avatar ? (
                <img
                  src={user.avatar}
                  alt={user.username}
                  className="w-8 h-8 rounded-full border border-slate-200 flex-shrink-0 object-cover"
                />
              ) : (
                <div className="w-8 h-8 rounded-full bg-blue-600 flex-shrink-0 flex items-center justify-center text-white text-sm font-bold">
                  {user.username.charAt(0).toUpperCase()}
                </div>
              )}
              {!isCollapsed && (
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold truncate text-slate-800">{user.username}</p>
                  <p className="text-[10px] text-slate-500 truncate">{user.role}</p>
                </div>
              )}
            </div>
          </div>
        )}
      </aside>
    </>
  );
};

export default Sidebar;
