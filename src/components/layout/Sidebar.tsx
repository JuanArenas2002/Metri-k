import React, { useState, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { SIDEBAR_ITEMS, ICONS } from '../../constants';
import type { User } from '../../types';

interface SidebarProps {
  user?: User;
  isOpen?: boolean;
  onClose?: () => void;
  onCollapsedChange?: (collapsed: boolean) => void;
}

type SidebarItem = (typeof SIDEBAR_ITEMS)[number];

// Returns true if any child of this item is currently active
function hasActiveChild(item: SidebarItem, pathname: string): boolean {
  return (
    'children' in item &&
    Array.isArray(item.children) &&
    item.children.length > 0 &&
    item.children.some((c) => pathname.startsWith(c.href))
  );
}

// ── Accordion nav item ────────────────────────────────────────────────────────

interface NavItemProps {
  item: SidebarItem;
  isCollapsed: boolean;
}

const NavItem: React.FC<NavItemProps> = ({ item, isCollapsed }) => {
  const location = useLocation();
  const children = 'children' in item && Array.isArray(item.children) ? item.children : [];
  const hasChildren = children.length > 0;
  const childActive = hasActiveChild(item, location.pathname);

  const [open, setOpen] = useState(false);

  // Auto-expand when navigating to a child route
  useEffect(() => {
    if (childActive) setOpen(true);
  }, [location.pathname, childActive]);

  // Collapse children when sidebar collapses
  useEffect(() => {
    if (isCollapsed) setOpen(false);
  }, [isCollapsed]);

  return (
    <div>
      {/* ── Parent row ── */}
      <div className="flex items-center group/row rounded-lg overflow-hidden">
        <NavLink
          to={item.href}
          end={!hasChildren}
          title={isCollapsed ? item.label : undefined}
          className={({ isActive }) =>
            `flex items-center gap-3 flex-1 min-w-0 px-3 py-2.5 rounded-lg transition-all duration-150
            ${isCollapsed ? 'justify-center' : ''}
            ${isActive || childActive
              ? 'bg-blue-50 text-blue-700'
              : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'}`
          }
        >
          {({ isActive }) => (
            <>
              <span
                className={`material-symbols-outlined text-[20px] flex-shrink-0 transition-colors ${
                  isActive || childActive ? 'text-blue-600' : 'text-slate-400 group-hover/row:text-slate-600'
                }`}
              >
                {item.icon}
              </span>
              {!isCollapsed && (
                <span
                  className={`text-sm truncate flex-1 transition-colors ${
                    isActive || childActive ? 'font-semibold text-blue-700' : 'font-medium text-slate-600'
                  }`}
                >
                  {item.label}
                </span>
              )}
            </>
          )}
        </NavLink>

        {/* Chevron toggle — only when sidebar is expanded and has children */}
        {!isCollapsed && hasChildren && (
          <button
            onClick={() => setOpen((v) => !v)}
            className={`flex-shrink-0 w-7 h-7 mr-1 flex items-center justify-center rounded-md transition-all duration-200
              ${open ? 'text-blue-500' : 'text-slate-300 hover:text-slate-500'}`}
            title={open ? 'Colapsar' : 'Expandir'}
          >
            <svg
              width="12"
              height="12"
              viewBox="0 0 12 12"
              fill="none"
              className={`transition-transform duration-200 ${open ? 'rotate-180' : 'rotate-0'}`}
            >
              <path d="M2 4l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        )}
      </div>

      {/* ── Children (accordion) ── */}
      {!isCollapsed && hasChildren && (
        <div
          className={`overflow-hidden transition-all duration-200 ease-in-out ${
            open ? 'max-h-60 opacity-100' : 'max-h-0 opacity-0'
          }`}
        >
          <div className="mt-1 ml-4 pl-3 border-l-2 border-slate-100 space-y-0.5 pb-1">
            {children.map((child) => (
              <NavLink
                key={child.id}
                to={child.href}
                end
                className={({ isActive }) =>
                  `flex items-center gap-2.5 px-2.5 py-2 rounded-lg transition-all duration-150 text-[13px]
                  ${isActive
                    ? 'bg-blue-50 text-blue-700 font-semibold'
                    : 'text-slate-400 hover:bg-slate-50 hover:text-slate-600 font-medium'}`
                }
              >
                {({ isActive }) => (
                  <>
                    <span
                      className={`material-symbols-outlined text-[15px] flex-shrink-0 ${
                        isActive ? 'text-blue-500' : 'text-slate-300'
                      }`}
                    >
                      {child.icon}
                    </span>
                    <span className="truncate">{child.label}</span>
                  </>
                )}
              </NavLink>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

// ── Sidebar ───────────────────────────────────────────────────────────────────

const Sidebar: React.FC<SidebarProps> = ({ user, isOpen = false, onClose, onCollapsedChange }) => {
  const [isCollapsed, setIsCollapsed] = useState(false);

  const toggleCollapse = () => {
    const next = !isCollapsed;
    setIsCollapsed(next);
    onCollapsedChange?.(next);
  };

  return (
    <>
      {/* Mobile backdrop */}
      <div
        className={`fixed inset-0 z-[49] bg-black/40 lg:hidden transition-opacity duration-300 ${
          isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        onClick={onClose}
      />

      <aside
        className={`
          fixed left-0 top-0 h-full bg-white border-r border-slate-200
          flex flex-col z-[60] overflow-y-auto overflow-x-hidden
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
            <NavItem key={item.id} item={item} isCollapsed={isCollapsed} />
          ))}
        </nav>

        {/* User profile */}
        {user && (
          <div className="p-3 border-t border-slate-100 flex-shrink-0">
            <div
              className={`flex items-center gap-3 p-2 rounded-lg hover:bg-slate-50 transition-colors ${
                isCollapsed ? 'justify-center' : ''
              }`}
            >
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
