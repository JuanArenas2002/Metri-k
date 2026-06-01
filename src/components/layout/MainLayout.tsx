import React from 'react';
import { Container } from '@juanarenas31/metrik-ui';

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
        'relative min-h-screen bg-bg text-fg',
        'transition-[margin] duration-base ease-metrik',
        sidebarCollapsed ? 'lg:ml-16' : 'lg:ml-60',
      ].join(' ')}
    >
      {header}
      <Container
        as="section"
        className="relative animate-fade-in"
        size="content"
        px={{ base: 4, sm: 6, lg: 8 }}
      >
        <div className="py-6 sm:py-7 lg:py-8 space-y-5 sm:space-y-6">{children}</div>
      </Container>
    </main>
  );
};

export default MainLayout;
