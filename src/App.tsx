import './App.css';
import { Outlet, useLocation } from 'react-router-dom';
import { useState, useEffect, Suspense } from 'react';
import { TooltipProvider, Toaster, Spinner } from '@juanarenas31/metrik-ui';
import Sidebar from './components/layout/Sidebar';
import Header from './components/layout/Header';
import MainLayout from './components/layout/MainLayout';
import ScrollToTop from './components/common/ScrollToTop';
import BackToTopButton from './components/common/BackToTopButton';
import { api } from './services/api';
import { useAuth } from './auth/AuthProvider';
import type { User } from './types';

function getTitleFromPath(path: string): string {
  if (path.includes('investigador')) return 'Investigador';
  if (path.includes('grupos')) return 'Grupos de Investigación';
  return 'Panel de Métricas';
}

function App() {
  const location = useLocation();
  const { user: authUser } = useAuth();
  // RequireAuth ya garantizó la sesión; mapeamos el AuthUser al User que esperan Sidebar/Header.
  const currentUser: User | null = authUser
    ? {
        id: String(authUser.id),
        username: authUser.full_name,
        role: 'user',
        institution: '',
        avatar: undefined,
      }
    : null;
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [manualReviewCount, setManualReviewCount] = useState(0);

  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const fetchReviewCount = () => {
      api
        .getExternalRecordStatusSummary()
        .then((data) => setManualReviewCount(data?.manual_review ?? 0))
        .catch(() => {});
    };
    fetchReviewCount();
    const interval = setInterval(fetchReviewCount, 60_000);
    return () => clearInterval(interval);
  }, []);

  return (
    <TooltipProvider delayDuration={200}>
      <ScrollToTop />
      <Sidebar
        user={currentUser || undefined}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onCollapsedChange={setSidebarCollapsed}
        badgeCounts={{ revision: manualReviewCount }}
      />
      <MainLayout
        sidebarCollapsed={sidebarCollapsed}
        header={
          <Header
            title={getTitleFromPath(location.pathname)}
            userAvatar={currentUser?.avatar}
            onMenuClick={() => setSidebarOpen(true)}
          />
        }
      >
        <Suspense
          fallback={
            <div className="flex items-center justify-center py-24">
              <Spinner size="lg" />
            </div>
          }
        >
          <Outlet />
        </Suspense>
      </MainLayout>
      <BackToTopButton />
      <Toaster />
    </TooltipProvider>
  );
}

export default App;
