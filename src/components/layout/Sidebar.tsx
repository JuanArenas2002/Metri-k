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

/* ── Brand mark ─────────────────────────────────────────────────────── */

const BrandMark: React.FC<{ collapsed: boolean }> = ({ collapsed }) => (
  <div className={`flex items-center gap-2.5 ${collapsed ? 'justify-center' : ''}`}>
    <div
      className="relative flex-shrink-0 w-7 h-7 rounded-md flex items-center justify-center"
      style={{
        background:
          'linear-gradient(135deg, var(--color-accent) 0%, var(--color-accent-active) 100%)',
      }}
    >
      <span
        className="text-white font-semibold tracking-tight"
        style={{ fontSize: '13px', lineHeight: 1 }}
      >
        Mk
      </span>
      <div
        aria-hidden
        className="absolute inset-0 rounded-md pointer-events-none"
        style={{ boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.18)' }}
      />
    </div>
    {!collapsed && (
      <div className="flex flex-col leading-tight min-w-0">
        <span className="text-sm font-semibold tracking-tight text-text truncate">Metri-K</span>
        <span className="text-2xs text-text-faint truncate">Research Analytics</span>
      </div>
    )}
  </div>
);

/* ── NavItem ────────────────────────────────────────────────────────── */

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

  // Sum of children badges as the parent badge (when collapsed)
  const parentBadge = hasChildren
    ? children.reduce((sum, c) => sum + (badgeCounts?.[c.id] ?? 0), 0)
    : 0;

  return (
    <div>
      <div className="flex items-center gap-0.5 group/row">
        <NavLink
          to={item.href}
          end={!hasChildren}
          title={isCollapsed ? item.label : undefined}
          className={({ isActive }) => {
            const active = isActive || childActive;
            return [
              'relative flex items-center gap-2.5 flex-1 min-w-0',
              'px-2.5 py-1.5 rounded-md',
              'transition-colors duration-fast ease-out-soft cursor-pointer',
              isCollapsed ? 'justify-center px-0' : '',
              active
                ? 'bg-bg-soft text-text font-medium'
                : 'text-text-muted hover:text-text hover:bg-[var(--color-hover)]',
            ].join(' ');
          }}
        >
          {({ isActive }) => {
            const active = isActive || childActive;
            return (
              <>
                <span
                  className={[
                    'material-symbols-outlined text-[18px] flex-shrink-0',
                    'transition-colors duration-fast',
                    active ? 'text-accent' : 'text-text-faint group-hover/row:text-text-soft',
                  ].join(' ')}
                  style={{
                    fontVariationSettings: active
                      ? "'FILL' 1, 'wght' 500"
                      : "'FILL' 0, 'wght' 400",
                  }}
                >
                  {item.icon}
                </span>

                {!isCollapsed && (
                  <span className="text-sm flex-1 truncate">{item.label}</span>
                )}

                {/* Badge for parent (sum of children) when collapsed */}
                {isCollapsed && parentBadge > 0 && (
                  <span
                    className="absolute top-1 right-1 min-w-[6px] h-[6px] rounded-full"
                    style={{ background: 'var(--color-accent)' }}
                    aria-label={`${parentBadge} elementos`}
                  />
                )}
              </>
            );
          }}
        </NavLink>

        {!isCollapsed && hasChildren && (
          <button
            onClick={() => setOpen((v) => !v)}
            className={[
              'flex-shrink-0 w-6 h-6 flex items-center justify-center rounded-sm',
              'transition-colors duration-fast cursor-pointer',
              'text-text-faint hover:text-text hover:bg-[var(--color-hover)]',
            ].join(' ')}
            title={open ? 'Colapsar' : 'Expandir'}
            aria-expanded={open}
          >
            <svg
              width="10"
              height="10"
              viewBox="0 0 12 12"
              fill="none"
              className={`transition-transform duration-base ease-out-soft ${
                open ? 'rotate-90' : 'rotate-0'
              }`}
            >
              <path
                d="M4 2l4 4-4 4"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        )}
      </div>

      {/* Children */}
      {!isCollapsed && hasChildren && (
        <div
          className={`overflow-hidden transition-[max-height,opacity] duration-base ease-out-soft ${
            open ? 'max-h-64 opacity-100' : 'max-h-0 opacity-0'
          }`}
        >
          <div className="mt-0.5 ml-3.5 pl-3 py-0.5 space-y-px border-l border-border">
            {children.map((child) => {
              const badge = badgeCounts?.[child.id] ?? 0;
              return (
                <NavLink
                  key={child.id}
                  to={child.href}
                  end
                  className={({ isActive }) =>
                    [
                      'flex items-center gap-2.5 px-2.5 py-1.5 rounded-md',
                      'text-[13px] transition-colors duration-fast cursor-pointer',
                      isActive
                        ? 'bg-accent-soft text-accent font-medium'
                        : 'text-text-muted hover:text-text hover:bg-[var(--color-hover)]',
                    ].join(' ')
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span
                        className={[
                          'material-symbols-outlined text-[15px] flex-shrink-0',
                          isActive ? 'text-accent' : 'text-text-faint',
                        ].join(' ')}
                        style={{
                          fontVariationSettings: isActive
                            ? "'FILL' 1, 'wght' 500"
                            : "'FILL' 0, 'wght' 400",
                        }}
                      >
                        {child.icon}
                      </span>
                      <span className="truncate flex-1">{child.label}</span>
                      {badge > 0 && (
                        <span
                          className="flex-shrink-0 min-w-[18px] h-[16px] px-1 rounded-full text-[10px] font-medium tabular-nums flex items-center justify-center"
                          style={{
                            background: isActive ? 'var(--color-accent)' : 'var(--color-bg-soft)',
                            color: isActive
                              ? 'var(--color-accent-fg)'
                              : 'var(--color-text-muted)',
                            border: isActive
                              ? 'none'
                              : 'var(--border-thin) solid var(--color-border)',
                          }}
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

/* ── Section Label ──────────────────────────────────────────────────── */

const SectionLabel: React.FC<{ label: string; collapsed: boolean }> = ({ label, collapsed }) => {
  if (collapsed) {
    return <div className="my-2 mx-2.5 h-px bg-border" />;
  }
  return (
    <div className="px-2.5 pt-4 pb-1.5">
      <span className="text-[10.5px] uppercase tracking-uppercase font-medium text-text-faint select-none">
        {label}
      </span>
    </div>
  );
};

/* ── Sidebar ────────────────────────────────────────────────────────── */

const Sidebar: React.FC<SidebarProps> = ({
  user,
  isOpen = false,
  onClose,
  onCollapsedChange,
  badgeCounts,
}) => {
  const [isCollapsed, setIsCollapsed] = useState(false);

  const toggleCollapse = () => {
    const next = !isCollapsed;
    setIsCollapsed(next);
    onCollapsedChange?.(next);
  };

  const menuItems = SIDEBAR_ITEMS.slice(0, 4);
  const toolItems = SIDEBAR_ITEMS.slice(4);

  return (
    <>
      {/* Mobile backdrop */}
      <div
        className={`fixed inset-0 z-drawer bg-text/30 backdrop-blur-sm lg:hidden transition-opacity duration-base ${
          isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        onClick={onClose}
      />

      <aside
        className={[
          'fixed left-0 top-0 h-full flex flex-col z-sidebar',
          'overflow-x-hidden bg-surface',
          'transition-[width,transform] duration-base ease-out-soft',
          isCollapsed ? 'w-[var(--layout-sidebar-w-collapsed)]' : 'w-[var(--layout-sidebar-w)]',
          isOpen ? 'translate-x-0' : '-translate-x-full',
          'lg:translate-x-0',
          'border-r border-border',
        ].join(' ')}
      >
        {/* ── Top: brand + collapse ── */}
        <div
          className={`flex items-center px-3 flex-shrink-0 border-b border-border ${
            isCollapsed ? 'justify-center' : 'justify-between'
          }`}
          style={{ height: 'var(--layout-header-h)' }}
        >
          <BrandMark collapsed={isCollapsed} />

          {!isCollapsed && (
            <button
              onClick={toggleCollapse}
              className="hidden lg:flex items-center justify-center w-7 h-7 rounded-sm text-text-faint hover:text-text hover:bg-[var(--color-hover)] transition-colors duration-fast cursor-pointer"
              aria-label="Colapsar barra lateral"
              title="Colapsar"
            >
              <span className="material-symbols-outlined text-[17px]">
                {ICONS.MENU_OPEN}
              </span>
            </button>
          )}

          {/* Mobile close */}
          {!isCollapsed && (
            <button
              onClick={onClose}
              className="lg:hidden flex items-center justify-center w-7 h-7 rounded-sm text-text-faint hover:text-text hover:bg-[var(--color-hover)] transition-colors duration-fast cursor-pointer"
              aria-label="Cerrar"
            >
              <span className="material-symbols-outlined text-[17px]">close</span>
            </button>
          )}
        </div>

        {/* Expand button — visible only when collapsed (desktop) */}
        {isCollapsed && (
          <button
            onClick={toggleCollapse}
            className="hidden lg:flex absolute left-1/2 -translate-x-1/2 top-[68px] items-center justify-center w-7 h-7 rounded-sm text-text-faint hover:text-text hover:bg-[var(--color-hover)] transition-colors duration-fast cursor-pointer"
            aria-label="Expandir"
            title="Expandir"
          >
            <span className="material-symbols-outlined text-[17px]">{ICONS.MENU}</span>
          </button>
        )}

        {/* ── Navigation ── */}
        <nav
          className="flex-1 overflow-y-auto px-2 py-2"
          style={isCollapsed ? { paddingTop: '36px' } : undefined}
        >
          {!isCollapsed && <SectionLabel label="Menú" collapsed={false} />}
          {isCollapsed && <SectionLabel label="" collapsed={true} />}
          <div className="space-y-0.5">
            {menuItems.map((item) => (
              <NavItem
                key={item.id}
                item={item}
                isCollapsed={isCollapsed}
                badgeCounts={badgeCounts}
              />
            ))}
          </div>

          <SectionLabel label="Herramientas" collapsed={isCollapsed} />
          <div className="space-y-0.5">
            {toolItems.map((item) => (
              <NavItem
                key={item.id}
                item={item}
                isCollapsed={isCollapsed}
                badgeCounts={badgeCounts}
              />
            ))}
          </div>
        </nav>

        {/* ── User card ── */}
        {user && (
          <div className="p-2 flex-shrink-0 border-t border-border">
            <button
              type="button"
              className={[
                'w-full flex items-center gap-2.5 p-1.5 rounded-md',
                'transition-colors duration-fast cursor-pointer',
                'hover:bg-[var(--color-hover)]',
                isCollapsed ? 'justify-center' : '',
              ].join(' ')}
              title={isCollapsed ? user.username : undefined}
            >
              {user.avatar ? (
                <img
                  src={user.avatar}
                  alt={user.username}
                  className="w-7 h-7 rounded-full flex-shrink-0 object-cover ring-1 ring-border"
                />
              ) : (
                <div
                  className="w-7 h-7 rounded-full flex-shrink-0 flex items-center justify-center text-[11px] font-semibold text-white"
                  style={{
                    background:
                      'linear-gradient(135deg, var(--color-accent) 0%, var(--color-accent-active) 100%)',
                  }}
                >
                  {user.username.charAt(0).toUpperCase()}
                </div>
              )}
              {!isCollapsed && (
                <>
                  <div className="min-w-0 flex-1 text-left">
                    <p className="text-[13px] font-medium truncate text-text">
                      {user.username}
                    </p>
                    <p className="text-[11px] truncate text-text-muted">{user.role}</p>
                  </div>
                  <span className="material-symbols-outlined text-[15px] text-text-faint flex-shrink-0">
                    unfold_more
                  </span>
                </>
              )}
            </button>
          </div>
        )}
      </aside>
    </>
  );
};

export default Sidebar;
