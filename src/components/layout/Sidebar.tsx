import React, { useState, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { SIDEBAR_ITEMS, ICONS } from '../../constants';
import type { User } from '../../types';

interface SidebarProps {
  user?: User;
  isOpen?: boolean;
  onClose?: () => void;
  onCollapsedChange?: (collapsed: boolean) => void;
  badgeCounts?: Record<string, number>;
}

type SidebarItem = (typeof SIDEBAR_ITEMS)[number];

function hasActiveChild(item: SidebarItem, pathname: string): boolean {
  return (
    'children' in item &&
    Array.isArray(item.children) &&
    item.children.length > 0 &&
    item.children.some((c) => pathname.startsWith(c.href))
  );
}

// ── Nav Item ─────────────────────────────────────────────────────────────────

interface NavItemProps {
  item: SidebarItem;
  isCollapsed: boolean;
  badgeCounts?: Record<string, number>;
}

const NavItem: React.FC<NavItemProps> = ({ item, isCollapsed, badgeCounts }) => {
  const location = useLocation();
  const children = 'children' in item && Array.isArray(item.children) ? item.children : [];
  const hasChildren = children.length > 0;
  const childActive = hasActiveChild(item, location.pathname);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (childActive) setOpen(true);
  }, [location.pathname, childActive]);

  useEffect(() => {
    if (isCollapsed) setOpen(false);
  }, [isCollapsed]);

  return (
    <div>
      {/* Parent row */}
      <div className="flex items-center group/row">
        <NavLink
          to={item.href}
          end={!hasChildren}
          title={isCollapsed ? item.label : undefined}
          className={({ isActive }) => {
            const active = isActive || childActive;
            return [
              'flex items-center gap-3 flex-1 min-w-0 px-3 py-2.5 rounded-xl transition-all duration-200 cursor-pointer',
              isCollapsed ? 'justify-center' : '',
              active
                ? 'nav-active-glow text-white'
                : 'text-white/50 hover:text-white/85 hover:bg-white/[0.07]',
            ].join(' ');
          }}
        >
          {({ isActive }) => {
            const active = isActive || childActive;
            return (
              <>
                <span
                  className={`material-symbols-outlined text-[20px] flex-shrink-0 transition-all duration-200 ${
                    active ? 'text-blue-400' : 'text-white/40 group-hover/row:text-white/70'
                  }`}
                  style={active ? { filter: 'drop-shadow(0 0 6px rgba(96,165,250,0.7))' } : {}}
                >
                  {item.icon}
                </span>
                {!isCollapsed && (
                  <span
                    className={`text-[13px] tracking-wide truncate flex-1 font-medium transition-colors duration-200 ${
                      active ? 'text-white font-semibold' : 'text-white/55'
                    }`}
                  >
                    {item.label}
                  </span>
                )}
                {/* Active indicator dot */}
                {active && !isCollapsed && (
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-400 flex-shrink-0 pulse-dot" />
                )}
              </>
            );
          }}
        </NavLink>

        {/* Chevron toggle */}
        {!isCollapsed && hasChildren && (
          <button
            onClick={() => setOpen((v) => !v)}
            className={`flex-shrink-0 w-7 h-7 mr-1 flex items-center justify-center rounded-lg transition-all duration-200 cursor-pointer ${
              open ? 'text-blue-400 bg-white/10' : 'text-white/25 hover:text-white/60 hover:bg-white/[0.06]'
            }`}
            title={open ? 'Colapsar' : 'Expandir'}
          >
            <svg
              width="11" height="11" viewBox="0 0 12 12" fill="none"
              className={`transition-transform duration-200 ${open ? 'rotate-180' : 'rotate-0'}`}
            >
              <path d="M2 4l4 4 4-4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        )}
      </div>

      {/* Children accordion */}
      {!isCollapsed && hasChildren && (
        <div
          className={`overflow-hidden transition-all duration-250 ease-in-out ${
            open ? 'max-h-60 opacity-100' : 'max-h-0 opacity-0'
          }`}
        >
          <div className="mt-1 ml-4 pl-3 border-l border-white/10 space-y-0.5 pb-1">
            {children.map((child) => {
              const badge = badgeCounts?.[child.id] ?? 0;
              return (
                <NavLink
                  key={child.id}
                  to={child.href}
                  end
                  className={({ isActive }) =>
                    `flex items-center gap-2.5 px-2.5 py-2 rounded-lg transition-all duration-150 text-[12px] cursor-pointer ${
                      isActive
                        ? 'bg-blue-500/20 text-blue-300 font-semibold'
                        : 'text-white/35 hover:bg-white/[0.06] hover:text-white/70 font-medium'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span
                        className={`material-symbols-outlined text-[14px] flex-shrink-0 ${
                          isActive ? 'text-blue-400' : 'text-white/25'
                        }`}
                      >
                        {child.icon}
                      </span>
                      <span className="truncate flex-1">{child.label}</span>
                      {badge > 0 && (
                        <span
                          className="flex-shrink-0 min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-bold flex items-center justify-center"
                          style={{ background: '#DC2626', color: '#fff' }}
                        >
                          {badge > 99 ? '99+' : badge}
                        </span>
                      )}
                    </>
                  )}
                </NavLink>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

// ── Section Label ─────────────────────────────────────────────────────────────

const SectionLabel: React.FC<{ label: string; collapsed: boolean }> = ({ label, collapsed }) => {
  if (collapsed) return <div className="my-2 border-t border-white/[0.08]" />;
  return (
    <p className="px-3 pt-5 pb-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-white/25 select-none">
      {label}
    </p>
  );
};

// ── Sidebar ───────────────────────────────────────────────────────────────────

const Sidebar: React.FC<SidebarProps> = ({ user, isOpen = false, onClose, onCollapsedChange, badgeCounts }) => {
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
        className={`fixed inset-0 z-[49] bg-black/50 backdrop-blur-sm lg:hidden transition-opacity duration-300 ${
          isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        onClick={onClose}
      />

      <aside
        className={`
          fixed left-0 top-0 h-full
          flex flex-col z-[60]
          overflow-x-hidden sidebar-scroll
          transition-all duration-300 ease-in-out
          ${isCollapsed ? 'w-[72px]' : 'w-64'}
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
          lg:translate-x-0
        `}
        style={{
          background: 'linear-gradient(165deg, var(--sidebar-bg-from) 0%, var(--sidebar-bg-to) 100%)',
          borderRight: '1px solid rgba(255,255,255,0.07)',
        }}
      >
        {/* Subtle top glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 right-0 h-32 opacity-40"
          style={{
            background: 'radial-gradient(ellipse at 50% -20%, rgba(59,130,246,0.4) 0%, transparent 70%)',
          }}
        />

        {/* ── Logo ── */}
        <div
          className="relative flex items-center gap-3 px-4 py-[18px] flex-shrink-0"
          style={{ borderBottom: '1px solid rgba(255,255,255,0.07)' }}
        >
          {/* Logo mark */}
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
            style={{
              background: 'linear-gradient(135deg, #3B82F6 0%, #1E40AF 100%)',
              boxShadow: '0 0 16px rgba(59,130,246,0.45)',
            }}
          >
            <span className="material-symbols-outlined text-white text-[16px]"
              style={{ fontVariationSettings: "'FILL' 1, 'wght' 500" }}>
              analytics
            </span>
          </div>

          {!isCollapsed && (
            <div className="flex-1 min-w-0">
              <span
                className="block text-[15px] font-bold tracking-widest text-white truncate"
                style={{ fontFamily: "'Fira Code', monospace", letterSpacing: '0.18em' }}
              >
                METRI-K
              </span>
              <span className="block text-[10px] text-white/35 tracking-wider">
                Research Analytics
              </span>
            </div>
          )}

          {/* Desktop collapse */}
          <button
            onClick={toggleCollapse}
            className={`hidden lg:flex items-center justify-center w-7 h-7 rounded-lg transition-all duration-200 cursor-pointer text-white/30 hover:text-white/80 hover:bg-white/10 flex-shrink-0 ${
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
            className="lg:hidden flex items-center justify-center w-7 h-7 rounded-lg transition-colors cursor-pointer text-white/30 hover:text-white/80 hover:bg-white/10 flex-shrink-0 ml-auto"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>

        {/* ── Navigation ── */}
        <nav className="flex-1 overflow-y-auto sidebar-scroll px-2.5 py-3 space-y-0.5">
          <SectionLabel label="Menu" collapsed={isCollapsed} />
          {SIDEBAR_ITEMS.slice(0, 4).map((item) => (
            <NavItem key={item.id} item={item} isCollapsed={isCollapsed} badgeCounts={badgeCounts} />
          ))}

          <SectionLabel label="Herramientas" collapsed={isCollapsed} />
          {SIDEBAR_ITEMS.slice(4).map((item) => (
            <NavItem key={item.id} item={item} isCollapsed={isCollapsed} badgeCounts={badgeCounts} />
          ))}
        </nav>

        {/* ── User Profile ── */}
        {user && (
          <div
            className="p-3 flex-shrink-0"
            style={{ borderTop: '1px solid rgba(255,255,255,0.07)' }}
          >
            <div
              className={`flex items-center gap-3 p-2.5 rounded-xl transition-all duration-200 cursor-pointer group/user hover:bg-white/[0.07] ${
                isCollapsed ? 'justify-center' : ''
              }`}
            >
              {user.avatar ? (
                <img
                  src={user.avatar}
                  alt={user.username}
                  className="w-8 h-8 rounded-full flex-shrink-0 object-cover"
                  style={{ boxShadow: '0 0 0 2px rgba(59,130,246,0.5)' }}
                />
              ) : (
                <div
                  className="w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center text-white text-[13px] font-bold"
                  style={{
                    background: 'linear-gradient(135deg, #3B82F6 0%, #1D4ED8 100%)',
                    boxShadow: '0 0 0 2px rgba(59,130,246,0.35)',
                  }}
                >
                  {(user.username ?? user.name ?? 'U').charAt(0).toUpperCase()}
                </div>
              )}
              {!isCollapsed && (
                <div className="min-w-0 flex-1">
                  <p className="text-[12px] font-semibold truncate text-white/90 group-hover/user:text-white transition-colors">
                    {user.username ?? user.name ?? '—'}
                  </p>
                  <p className="text-[10px] text-white/35 truncate">{user.role}</p>
                </div>
              )}
              {!isCollapsed && (
                <span className="material-symbols-outlined text-[16px] text-white/20 group-hover/user:text-white/50 transition-colors flex-shrink-0">
                  more_vert
                </span>
              )}
            </div>
          </div>
        )}
      </aside>
    </>
  );
};

export default Sidebar;
