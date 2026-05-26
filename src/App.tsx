import './App.css'
import { Outlet, useLocation } from 'react-router-dom'
import { useState, useEffect } from 'react'
import Sidebar from './components/layout/Sidebar'
import Header from './components/layout/Header'
import ScrollToTop from './components/common/ScrollToTop'
import BackToTopButton from './components/common/BackToTopButton'
import { api } from './services/api'
import type { User } from './types'

function App() {
  const location = useLocation()
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [manualReviewCount, setManualReviewCount] = useState(0)

  // Close sidebar on route change (mobile navigation)
  useEffect(() => {
    setSidebarOpen(false)
  }, [location.pathname])

  const getTitleFromPath = (path: string): string => {
    if (path.includes('investigador')) return 'Investigador'
    if (path.includes('grupos')) return 'Grupos de Investigación'
    return 'Metri-K Dashboard'
  }

  useEffect(() => {
    const fetchCurrentUser = async () => {
      try {
        setIsLoading(true)
        const userData = await api.getCurrentUser()
        const user: User = {
          id: userData.id,
          username: userData.username ?? userData.name,
          role: userData.role || 'user',
          institution: userData.institution ?? '',
          avatar: userData.avatar,
        }
        setCurrentUser(user)
      } catch {
        setCurrentUser(null)
      } finally {
        setIsLoading(false)
      }
    }
    fetchCurrentUser()
  }, [])

  useEffect(() => {
    const fetchReviewCount = () => {
      api.getExternalRecordStatusSummary()
        .then((data) => setManualReviewCount(data?.manual_review ?? 0))
        .catch(() => {})
    }
    fetchReviewCount()
    const interval = setInterval(fetchReviewCount, 60_000)
    return () => clearInterval(interval)
  }, [])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4" />
          <p className="text-gray-600 text-sm">Cargando...</p>
        </div>
      </div>
    )
  }

  return (
    <>
      <ScrollToTop />
      <Sidebar
        user={currentUser || undefined}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onCollapsedChange={setSidebarCollapsed}
        badgeCounts={{ revision: manualReviewCount }}
      />
      <main
        className={`min-h-screen transition-all duration-300 ${
          sidebarCollapsed ? 'lg:ml-[72px]' : 'lg:ml-64'
        }`}
      >
        <Header
          title={getTitleFromPath(location.pathname)}
          userAvatar={currentUser?.avatar}
          onMenuClick={() => setSidebarOpen(true)}
        />
        <div className="p-4 sm:p-6 lg:p-8 space-y-5 w-full">
          <Outlet />
        </div>
      </main>
      <BackToTopButton />
    </>
  )
}

export default App
