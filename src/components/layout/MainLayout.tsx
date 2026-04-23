import React from 'react';

interface MainLayoutProps {
  children: React.ReactNode;
}

/**
 * MainLayout — wraps page content with mesh gradient background
 * and proper sidebar offset + padding.
 */
const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
  return (
    <main className="ml-0 lg:ml-64 min-h-screen transition-all duration-300 bg-mesh">
      <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-[1600px] mx-auto animate-fade-up">
        {children}
      </div>
    </main>
  );
};

export default MainLayout;
