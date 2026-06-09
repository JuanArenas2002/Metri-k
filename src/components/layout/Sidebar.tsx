import React, { useState, useEffect, useRef } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { Button } from "@juanarenas31/metrik-ui";
import { SIDEBAR_ITEMS, ICONS } from "../../constants";
import type { User } from "../../types";
import metriKLogo from "../../assets/metri-k-logo.png";

interface SidebarProps {
  user?: User;
  isOpen?: boolean;
  onClose?: () => void;
  onCollapsedChange?: (collapsed: boolean) => void;
  badgeCounts?: Record<string, number>;
  /** Controla el colapso externamente (si se pasa, el estado es controlado) */
  collapsed?: boolean;
  /** Estado inicial de colapso (solo para uncontrolled) */
  defaultCollapsed?: boolean;
}

type SidebarItem = (typeof SIDEBAR_ITEMS)[number];
type SidebarGrandchild = {
  id: string;
  href: string;
  label: string;
  icon: string;
};
type SidebarChild = {
  id: string;
  href: string;
  label: string;
  icon: string;
  children?: SidebarGrandchild[];
};

function getChildren(item: SidebarItem): SidebarChild[] {
  return "children" in item && Array.isArray(item.children)
    ? (item.children as SidebarChild[])
    : [];
}

function hasActiveChild(item: SidebarItem, pathname: string): boolean {
  if (
    !("children" in item) ||
    !Array.isArray(item.children) ||
    item.children.length === 0
  )
    return false;
  return (item.children as SidebarChild[]).some((c) => {
    if (pathname.startsWith(c.href)) return true;
    if (c.children) return c.children.some((g) => pathname.startsWith(g.href));
    return false;
  });
}

/* ── Brand mark ─────────────────────────────────────────────────────── */
const BrandMark: React.FC<{ collapsed: boolean }> = ({ collapsed }) => {
  if (collapsed) {
    return (
      <div className="flex items-center justify-center w-full">
        <img
          src={metriKLogo}
          alt="Metri-K"
          className="w-9 h-9 object-contain select-none"
          draggable={false}
        />
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2.5 w-full min-w-0">
      <img
        src={metriKLogo}
        alt="Metri-K"
        className="w-9 h-9 flex-shrink-0 object-contain select-none"
        draggable={false}
      />

      <div className="flex flex-col items-center min-w-0 leading-none">
        <span className="text-[12px] font-bold tracking-[0.15em] text-fg leading-none">
          Insight
        </span>

        <span className="text-[18px] font-extrabold tracking-tight text-fg leading-none mt-0.5">
          Metri<span className="text-teal-500">-</span>
          <span className="text-coral-500">K</span>
        </span>
      </div>
    </div>
  );
};

/* ── ChildItem (1st-level submenu, may have grandchildren) ──────────── */

interface ChildItemProps {
  child: SidebarChild;
  badgeCounts?: Record<string, number>;
}

const ChildItem: React.FC<ChildItemProps> = ({ child, badgeCounts }) => {
  const location = useLocation();
  const grandchildren = child.children ?? [];
  const hasGrandchildren = grandchildren.length > 0;
  const grandchildActive =
    hasGrandchildren &&
    grandchildren.some((g) => location.pathname.startsWith(g.href));
  const [open, setOpen] = useState(grandchildActive);

  useEffect(() => {
    if (grandchildActive) setOpen(true);
  }, [location.pathname, grandchildActive]);

  const badge = badgeCounts?.[child.id] ?? 0;

  const baseLink = (active: boolean) =>
    [
      "flex items-center gap-2.5 px-2.5 py-1.5 rounded-md",
      "text-[13px] transition-colors duration-fast cursor-pointer",
      active
        ? "bg-primary-soft text-primary font-medium"
        : "text-fg-muted hover:text-fg hover:bg-surface-muted",
    ].join(" ");

  if (!hasGrandchildren) {
    return (
      <NavLink
        to={child.href}
        end
        className={({ isActive }) => baseLink(isActive)}
      >
        {({ isActive }) => (
          <>
            <span
              className={[
                "material-symbols-outlined text-[15px] flex-shrink-0",
                isActive ? "text-primary" : "text-fg-subtle",
              ].join(" ")}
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
                className={[
                  "flex-shrink-0 min-w-[18px] h-[16px] px-1 rounded-full text-[10px] font-medium tabular-nums flex items-center justify-center border",
                  isActive
                    ? "bg-primary text-primary-fg border-transparent"
                    : "bg-surface-muted text-fg-muted border-border",
                ].join(" ")}
              >
                {badge > 99 ? "99+" : badge}
              </span>
            )}
          </>
        )}
      </NavLink>
    );
  }

  return (
    <div>
      <div className="flex items-center gap-0.5">
        <NavLink
          to={child.href}
          className={({ isActive }) =>
            baseLink(isActive || grandchildActive) + " flex-1 min-w-0"
          }
        >
          {({ isActive }) => {
            const active = isActive || grandchildActive;
            return (
              <>
                <span
                  className={[
                    "material-symbols-outlined text-[15px] flex-shrink-0",
                    active ? "text-primary" : "text-fg-subtle",
                  ].join(" ")}
                  style={{
                    fontVariationSettings: active
                      ? "'FILL' 1, 'wght' 500"
                      : "'FILL' 0, 'wght' 400",
                  }}
                >
                  {child.icon}
                </span>
                <span className="truncate flex-1">{child.label}</span>
              </>
            );
          }}
        </NavLink>
        <button
          onClick={() => setOpen((v) => !v)}
          className={[
            "flex-shrink-0 w-5 h-5 flex items-center justify-center rounded-sm",
            "transition-colors duration-fast cursor-pointer",
            "text-fg-subtle hover:text-fg hover:bg-surface-muted",
          ].join(" ")}
          title={open ? "Colapsar" : "Expandir"}
          aria-expanded={open}
        >
          <svg
            width="9"
            height="9"
            viewBox="0 0 12 12"
            fill="none"
            className={`transition-transform duration-base ease-metrik ${open ? "rotate-90" : "rotate-0"}`}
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
      </div>

      <div
        className={`overflow-hidden transition-[max-height,opacity] duration-base ease-metrik ${
          open ? "max-h-60 opacity-100" : "max-h-0 opacity-0"
        }`}
        aria-hidden={!open}
      >
        <div className="mt-0.5 ml-3 pl-3 py-0.5 space-y-px border-l border-border">
          {grandchildren.map((g) => (
            <NavLink
              key={g.id}
              to={g.href}
              end
              className={({ isActive }) =>
                [
                  "flex items-center gap-2 px-2 py-1.5 rounded-md",
                  "text-[12px] transition-colors duration-fast cursor-pointer",
                  isActive
                    ? "bg-primary-soft text-primary font-medium"
                    : "text-fg-muted hover:text-fg hover:bg-surface-muted",
                ].join(" ")
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    className={[
                      "material-symbols-outlined text-[14px] flex-shrink-0",
                      isActive ? "text-primary" : "text-fg-subtle",
                    ].join(" ")}
                    style={{
                      fontVariationSettings: isActive
                        ? "'FILL' 1, 'wght' 500"
                        : "'FILL' 0, 'wght' 400",
                    }}
                  >
                    {g.icon}
                  </span>
                  <span className="truncate flex-1">{g.label}</span>
                </>
              )}
            </NavLink>
          ))}
        </div>
      </div>
    </div>
  );
};

/* ── NavItem ────────────────────────────────────────────────────────── */

interface NavItemProps {
  item: SidebarItem;
  isCollapsed: boolean;
  badgeCounts?: Record<string, number>;
}

const NavItem: React.FC<NavItemProps> = ({
  item,
  isCollapsed,
  badgeCounts,
}) => {
  const location = useLocation();
  const children = getChildren(item);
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
              "relative flex items-center gap-2.5 flex-1 min-w-0",
              "px-2.5 py-1.5 rounded-md",
              "transition-colors duration-fast ease-metrik cursor-pointer",
              isCollapsed ? "justify-center px-0" : "",
              active
                ? "bg-surface-muted text-fg font-medium"
                : "text-fg-muted hover:text-fg hover:bg-surface-muted",
            ].join(" ");
          }}
        >
          {({ isActive }) => {
            const active = isActive || childActive;
            return (
              <>
                <span
                  className={[
                    "material-symbols-outlined text-[18px] flex-shrink-0",
                    "transition-colors duration-fast",
                    active
                      ? "text-primary"
                      : "text-fg-subtle group-hover/row:text-fg-muted",
                  ].join(" ")}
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
                    className="absolute top-1 right-1 min-w-[6px] h-[6px] rounded-full bg-primary"
                    aria-label={`${parentBadge} elementos`}
                    role="img"
                  >
                    <span className="sr-only">{parentBadge} elementos</span>
                  </span>
                )}
              </>
            );
          }}
        </NavLink>

        {!isCollapsed && hasChildren && (
          <button
            onClick={() => setOpen((v) => !v)}
            className={[
              "flex-shrink-0 w-6 h-6 flex items-center justify-center rounded-sm",
              "transition-colors duration-fast cursor-pointer",
              "text-fg-subtle hover:text-fg hover:bg-surface-muted",
            ].join(" ")}
            title={open ? "Colapsar" : "Expandir"}
            aria-expanded={open}
            aria-controls={`submenu-${item.id}`}
          >
            <svg
              width="10"
              height="10"
              viewBox="0 0 12 12"
              fill="none"
              className={`transition-transform duration-base ease-metrik ${
                open ? "rotate-90" : "rotate-0"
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

      {!isCollapsed && hasChildren && (
        <div
          id={`submenu-${item.id}`}
          className={`overflow-hidden transition-[max-height,opacity] duration-base ease-metrik ${
            open ? "max-h-[500px] opacity-100" : "max-h-0 opacity-0"
          }`}
          aria-hidden={!open}
        >
          <div className="mt-0.5 ml-3.5 pl-3 py-0.5 space-y-px border-l border-border">
            {children.map((child) => (
              <ChildItem
                key={child.id}
                child={child}
                badgeCounts={badgeCounts}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

/* ── Section Label ──────────────────────────────────────────────────── */

function SectionLabel({
  label,
  collapsed,
}: {
  label: string;
  collapsed: boolean;
}) {
  if (collapsed) {
    return <div className="my-2 mx-2.5 h-px bg-border" />;
  }
  return (
    <div className="px-2.5 pt-4 pb-1.5">
      <span className="text-[10.5px] uppercase tracking-widest font-medium text-fg-subtle select-none">
        {label}
      </span>
    </div>
  );
}

/* ── Sidebar ────────────────────────────────────────────────────────── */

const Sidebar: React.FC<SidebarProps> = ({
  user,
  isOpen = false,
  onClose,
  onCollapsedChange,
  badgeCounts,
  collapsed,
  defaultCollapsed,
}) => {
  const asideRef = useRef<HTMLElement | null>(null);
  const previouslyFocused = useRef<HTMLElement | null>(null);

  const [isCollapsed, setIsCollapsed] = useState<boolean>(
    () => collapsed ?? defaultCollapsed ?? false,
  );

  // Sync when `collapsed` prop is controlled
  useEffect(() => {
    if (typeof collapsed === "boolean") setIsCollapsed(collapsed);
  }, [collapsed]);

  const toggleCollapse = () => {
    const next = !isCollapsed;
    // If controlled from outside, don't set state locally
    if (typeof collapsed === "boolean") {
      onCollapsedChange?.(next);
    } else {
      setIsCollapsed(next);
      onCollapsedChange?.(next);
    }
  };

  // Separate items by `section` instead of slicing
  const menuItems = (SIDEBAR_ITEMS as readonly any[]).filter(
    (i) => (i.section ?? "menu") === "menu",
  );
  const toolItems = (SIDEBAR_ITEMS as readonly any[]).filter(
    (i) => i.section === "tools",
  );

  // Focus trap & Escape handling when mobile panel is open
  useEffect(() => {
    if (!isOpen) return;
    previouslyFocused.current = document.activeElement as HTMLElement | null;

    const el = asideRef.current;
    // focus first focusable inside
    const focusable = el
      ? Array.from(
          el.querySelectorAll(
            'a,button,input,select,textarea,[tabindex]:not([tabindex="-1"])',
          ) as NodeListOf<HTMLElement>,
        ).filter((n) => !n.hasAttribute("disabled"))
      : [];
    if (focusable.length) focusable[0].focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose?.();
      // simple trap: handle Tab to keep focus inside
      if (e.key === "Tab" && el) {
        const nodes = Array.from(
          el.querySelectorAll(
            'a,button,input,select,textarea,[tabindex]:not([tabindex="-1"])',
          ) as NodeListOf<HTMLElement>,
        ).filter((n) => !n.hasAttribute("disabled"));
        if (nodes.length === 0) return;
        const first = nodes[0];
        const last = nodes[nodes.length - 1];
        if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        }
      }
    };

    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      previouslyFocused.current?.focus?.();
    };
  }, [isOpen, onClose]);

  return (
    <>
      {/* Mobile backdrop */}
      <div
        role="button"
        aria-label="Cerrar menú"
        aria-hidden={!isOpen}
        className={`fixed inset-0 z-overlay bg-fg/30 backdrop-blur-sm lg:hidden transition-opacity duration-base ${
          isOpen
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        }`}
        onClick={onClose}
      />

      <aside
        ref={asideRef}
        className={[
          "fixed left-0 top-0 h-full flex flex-col z-modal",
          "overflow-x-hidden bg-surface",
          "transition-[width,transform] duration-base ease-metrik",
          isCollapsed ? "w-16" : "w-60",
          isOpen ? "translate-x-0" : "-translate-x-full",
          "lg:translate-x-0",
          "border-r border-border",
        ].join(" ")}
      >
        {/* ── Top: brand + collapse ── */}
        <div
          className={`flex items-center h-14 px-3 flex-shrink-0 border-b border-border ${
            isCollapsed ? "justify-center" : ""
          }`}
        >
          <BrandMark collapsed={isCollapsed} />

          {!isCollapsed && (
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleCollapse}
              className="hidden lg:inline-flex h-7 w-7 ml-2 flex-shrink-0"
              aria-label="Colapsar barra lateral"
              title="Colapsar"
              aria-controls="sidebar-nav"
            >
              <span className="material-symbols-outlined text-[17px]">
                {ICONS.MENU_OPEN}
              </span>
            </Button>
          )}

          {!isCollapsed && (
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="lg:hidden h-7 w-7 ml-2 flex-shrink-0"
              aria-label="Cerrar"
            >
              <span className="material-symbols-outlined text-[17px]">
                close
              </span>
            </Button>
          )}
        </div>

        {/* Expand button — visible only when collapsed (desktop) */}
        {isCollapsed && (
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleCollapse}
            className="hidden lg:inline-flex absolute left-1/2 -translate-x-1/2 top-[68px] h-7 w-7"
            aria-label="Expandir"
            title="Expandir"
            aria-controls="sidebar-nav"
          >
            <span className="material-symbols-outlined text-[17px]">
              {ICONS.MENU}
            </span>
          </Button>
        )}

        {/* ── Navigation ── */}
        <nav
          id="sidebar-nav"
          className="flex-1 overflow-y-auto px-2 py-2"
          style={isCollapsed ? { paddingTop: "36px" } : undefined}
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
            <Button
              variant="ghost"
              fullWidth
              className={`h-auto justify-start gap-2.5 p-1.5 ${isCollapsed ? "justify-center" : ""}`}
              title={isCollapsed ? user.username : undefined}
            >
              {user.avatar ? (
                <img
                  src={user.avatar}
                  alt={user.username}
                  className="w-7 h-7 rounded-full flex-shrink-0 object-cover ring-1 ring-border"
                />
              ) : (
                <span className="w-7 h-7 rounded-full flex-shrink-0 flex items-center justify-center text-[11px] font-semibold text-primary-fg bg-gradient-to-br from-primary to-primary-hover">
                  {user.username.charAt(0).toUpperCase()}
                </span>
              )}
              {!isCollapsed && (
                <>
                  <span className="min-w-0 flex-1 text-left">
                    <span className="block text-[13px] font-medium truncate text-fg">
                      {user.username}
                    </span>
                    <span className="block text-[11px] truncate text-fg-muted">
                      {user.role}
                    </span>
                  </span>
                  <span className="material-symbols-outlined text-[15px] text-fg-subtle flex-shrink-0">
                    unfold_more
                  </span>
                </>
              )}
            </Button>
          </div>
        )}
      </aside>
    </>
  );
};

export default Sidebar;
