import { createBrowserRouter, Navigate } from 'react-router-dom'
import App from './App'
import GroupsDashboard from './pages/GroupsDashboard'
import ResearcherProfile from './pages/ResearcherProfile'
import ResearchersList from './pages/ResearchersList'
import ProductsList from './pages/ProductsList'
import PublicationDetail from './pages/PublicationDetail'
import PublicationDuplicates from './pages/PublicationDuplicates'
import JournalsList from './pages/JournalsList'
import FormatsList from './pages/FormatsList'
import SearchPage from './pages/SearchPage'
import StatisticsPage from './pages/StatisticsPage'
import ProceduresPage from './pages/ProceduresPage'
import NotFound from './pages/NotFound'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <App />,
    children: [
      {
        index: true,
        element: <Navigate to="/grupos" replace />
      },
      {
        path: 'grupos',
        element: <GroupsDashboard />
      },
      {
        path: 'investigadores',
        element: <ResearchersList />
      },
      {
        path: 'investigador/:id',
        element: <ResearcherProfile />
      },
      {
        path: 'productos',
        element: <ProductsList />
      },
      {
        path: 'productos/duplicados',
        element: <PublicationDuplicates />
      },
      {
        path: 'productos/:id',
        element: <PublicationDetail />
      },
      {
        path: 'revistas',
        element: <JournalsList />
      },
      {
        path: 'formatos',
        element: <FormatsList />
      },
      {
        path: 'consulta',
        element: <SearchPage />
      },
      {
        path: 'estadisticas',
        element: <StatisticsPage />
      },
      {
        path: 'procedimientos',
        element: <ProceduresPage />
      },
      {
        path: '*',
        element: <NotFound />
      }
    ]
  }
])
