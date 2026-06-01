import { createBrowserRouter, Navigate } from 'react-router-dom'
import App from './App'
import GroupsOverviewDashboard from './pages/GroupsOverviewDashboard'
import GroupsDashboard from './pages/GroupsDashboard'
import GroupsList from './pages/GroupsList'
import GrafoRelacionesPage from './pages/GrafoRelacionesPage'
import RelacionEmpresarialDashboard from './pages/RelacionEmpresarialDashboard'
import HistorialConvocatoriasPage from './pages/HistorialConvocatoriasPage'
import ResearcherProfile from './pages/ResearcherProfile'
import ResearchersList from './pages/ResearchersList'
import ProductsList from './pages/ProductsList'
import PublicationDetail from './pages/PublicationDetail'
import PublicationDuplicates from './pages/PublicationDuplicates'
import ManualReview from './pages/ManualReview'
import JournalsList from './pages/JournalsList'
import FormatsList from './pages/FormatsList'
import SearchPage from './pages/SearchPage'
import StatisticsPage from './pages/StatisticsPage'
import ProceduresPage from './pages/ProceduresPage'
import NotFound from './pages/NotFound'
import DataQualityDashboard from './pages/DataQualityDashboard'
import FieldConflictsPage from './pages/FieldConflictsPage'
import DQDuplicatesPage from './pages/DQDuplicatesPage'
import OrphanPublicationsPage from './pages/OrphanPublicationsPage'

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
        element: <GroupsOverviewDashboard />
      },
      {
        path: 'grupos/lista',
        element: <GroupsList />
      },
      {
        path: 'grupos/resumen',
        element: <RelacionEmpresarialDashboard />
      },
      {
        path: 'grupos/grafo',
        element: <GrafoRelacionesPage />
      },
      {
        path: 'grupos/:cod',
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
        path: 'productos/revision',
        element: <ManualReview />
      },
      {
        path: 'calidad',
        element: <DataQualityDashboard />
      },
      {
        path: 'calidad/conflictos',
        element: <FieldConflictsPage />
      },
      {
        path: 'calidad/duplicados',
        element: <DQDuplicatesPage />
      },
      {
        path: 'calidad/huerfanos',
        element: <OrphanPublicationsPage />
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
        path: 'historial',
        element: <HistorialConvocatoriasPage />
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
