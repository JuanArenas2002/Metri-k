import './App.css'
import { Outlet, useLocation } from 'react-router-dom'
import { useState, useEffect } from 'react'
import Sidebar from './components/layout/Sidebar'
import Header from './components/layout/Header'
import { api } from './services/api'
import type { User } from './types'

function App() {
  const location = useLocation()
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  const getTitleFromPath = (path: string): string => {
    if (path.includes('investigador')) return 'Investigador'
    if (path.includes('grupos')) return 'Grupos de Investigación'
    return 'Metri-K Dashboard'
  }

  // Load current user from API
  useEffect(() => {
    const fetchCurrentUser = async () => {
      try {
        setIsLoading(true)
        const userData = await api.getCurrentUser()
        
        // Map API response to User type
        const user: User = {
          id: userData.id,
          name: userData.name,
          email: userData.email,
          role: userData.role || 'user',
          avatar: userData.avatar,
        }
        
        setCurrentUser(user)
      } catch (error) {
        console.log('No user authenticated or API not available yet')
        console.error('Error fetching user:', error)
        setCurrentUser(null)
      } finally {
        setIsLoading(false)
      }
    }

    fetchCurrentUser()
  }, [])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Cargando...</p>
        </div>
      </div>
    )
  }

  return (
    <>
      <Sidebar user={currentUser || undefined} />
      <main className="ml-0 lg:ml-64 min-h-screen transition-all duration-250">
        <Header 
          title={getTitleFromPath(location.pathname)} 
          userAvatar={currentUser?.avatar}
        />
        <div className="p-8 space-y-8 w-full max-w-[1920px] mx-auto">
          <Outlet />
        </div>
      </main>
    </>
  )
}

export default App

