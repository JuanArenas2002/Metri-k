import React from 'react';

interface MainLayoutProps {
  children: React.ReactNode;
}

/**
 * MainLayout Component
 * Wrapper for main content area
 * Handles responsive spacing and sidebar offset
 */
const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
  return (
    <main className="ml-0 lg:ml-64 min-h-screen transition-all duration-250">
      <div className="p-4 lg:p-8 space-y-6 lg:space-y-8 max-w-[1600px] mx-auto">
        {children}
      </div>
    </main>
  );
};

export default MainLayout;
