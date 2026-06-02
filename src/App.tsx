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
import type { User } from './types';

function App() {
  const location = useLocation();
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [manualReviewCount, setManualReviewCount] = useState(0);

  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  const getTitleFromPath = (path: string): string => {
    if (path.includes('investigador')) return 'Investigador';
    if (path.includes('grupos')) return 'Grupos de Investigación';
    return 'Panel de Métricas';
  };

  useEffect(() => {
    const fetchCurrentUser = async () => {
      try {
        setIsLoading(true);
        const userData = await api.getCurrentUser();
        const user: User = {
          id: userData.id,
          username: userData.username ?? userData.name,
          role: userData.role || 'user',
          institution: userData.institution ?? '',
          avatar: userData.avatar,
        };
        setCurrentUser(user);
      } catch {
        setCurrentUser(null);
      } finally {
        setIsLoading(false);
      }
    };
    fetchCurrentUser();
  }, []);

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

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen bg-bg">
        <div className="flex flex-col items-center gap-3">
          <Spinner size="lg" />
          <p className="text-sm text-fg-muted">Cargando…</p>
        </div>
      </div>
    );
  }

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
