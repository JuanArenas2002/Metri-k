import { createBrowserRouter, Navigate } from 'react-router-dom'
import { lazy } from 'react'
import App from './App'

// Páginas cargadas bajo demanda (cada una en su propio chunk).
const GroupsOverviewDashboard    = lazy(() => import('./pages/GroupsOverviewDashboard'))
const GroupsDashboard            = lazy(() => import('./pages/GroupsDashboard'))
const GroupsList                 = lazy(() => import('./pages/GroupsList'))
const GrafoRelacionesPage        = lazy(() => import('./pages/GrafoRelacionesPage'))
const RelacionEmpresarialDashboard = lazy(() => import('./pages/RelacionEmpresarialDashboard'))
const HistorialConvocatoriasPage = lazy(() => import('./pages/HistorialConvocatoriasPage'))
const ResearcherProfile          = lazy(() => import('./pages/ResearcherProfile'))
const ResearchersList            = lazy(() => import('./pages/ResearchersList'))
const ProductsList               = lazy(() => import('./pages/ProductsList'))
const PublicationDetail          = lazy(() => import('./pages/PublicationDetail'))
const PublicationDuplicates      = lazy(() => import('./pages/PublicationDuplicates'))
const ManualReview               = lazy(() => import('./pages/ManualReview'))
const JournalsList               = lazy(() => import('./pages/JournalsList'))
const FormatsList                = lazy(() => import('./pages/FormatsList'))
const SearchPage                 = lazy(() => import('./pages/SearchPage'))
const StatisticsPage             = lazy(() => import('./pages/StatisticsPage'))
const ProceduresPage             = lazy(() => import('./pages/ProceduresPage'))
const NotFound                   = lazy(() => import('./pages/NotFound'))
const DataQualityDashboard       = lazy(() => import('./pages/DataQualityDashboard'))
const FieldConflictsPage         = lazy(() => import('./pages/FieldConflictsPage'))
const DQDuplicatesPage           = lazy(() => import('./pages/DQDuplicatesPage'))
const OrphanPublicationsPage     = lazy(() => import('./pages/OrphanPublicationsPage'))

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
