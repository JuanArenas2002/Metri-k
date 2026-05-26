import React from 'react';

interface MainLayoutProps {
  header?: React.ReactNode;
  children: React.ReactNode;
  sidebarCollapsed?: boolean;
}

/**
 * MainLayout — Soft SaaS canvas.
 *
 * Sidebar offset on lg+, sticky header, bounded content column.
 * All values come from tokens — no hardcoding here.
 */
const MainLayout: React.FC<MainLayoutProps> = ({
  header,
  children,
  sidebarCollapsed = false,
}) => {
  return (
    <main
      className={[
        'relative min-h-screen bg-bg text-text',
        'transition-[margin] duration-base ease-out-soft',
        sidebarCollapsed
          ? 'lg:ml-[var(--layout-sidebar-w-collapsed)]'
          : 'lg:ml-[var(--layout-sidebar-w)]',
      ].join(' ')}
    >
      {header}

      <div
        className="relative mx-auto max-w-content animate-fade-up"
        style={{ paddingInline: 'var(--layout-content-pad)' }}
      >
        <div className="py-6 sm:py-7 lg:py-8 space-y-5 sm:space-y-6">{children}</div>
      </div>
    </main>
  );
};

export default MainLayout;
