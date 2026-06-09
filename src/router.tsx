import { createBrowserRouter, Navigate } from 'react-router-dom'
import { lazy } from 'react'
import App from './App'
import LoginPage from './pages/LoginPage'

// Páginas cargadas bajo demanda (cada una en su propio chunk).
const GroupsOverviewDashboard      = lazy(() => import('./pages/GroupsOverviewDashboard'))
const GroupsDashboard              = lazy(() => import('./pages/GroupsDashboard'))
const GroupsList                   = lazy(() => import('./pages/GroupsList'))
const GrafoRelacionesPage          = lazy(() => import('./pages/GrafoRelacionesPage'))
const RelacionEmpresarialDashboard = lazy(() => import('./pages/RelacionEmpresarialDashboard'))
const HistorialConvocatoriasPage   = lazy(() => import('./pages/HistorialConvocatoriasPage'))
const ResearcherProfile            = lazy(() => import('./pages/ResearcherProfile'))
const ResearchersList              = lazy(() => import('./pages/ResearchersList'))
const ProductsList                 = lazy(() => import('./pages/ProductsList'))
const PublicationDetail            = lazy(() => import('./pages/PublicationDetail'))
const PublicationDuplicates        = lazy(() => import('./pages/PublicationDuplicates'))
const ManualReview                 = lazy(() => import('./pages/ManualReview'))
const JournalsList                 = lazy(() => import('./pages/JournalsList'))
const FormatsList                  = lazy(() => import('./pages/FormatsList'))
const SearchPage                   = lazy(() => import('./pages/SearchPage'))
const StatisticsPage               = lazy(() => import('./pages/StatisticsPage'))
const ProceduresPage               = lazy(() => import('./pages/ProceduresPage'))
const NotFound                     = lazy(() => import('./pages/NotFound'))
const DataQualityDashboard         = lazy(() => import('./pages/DataQualityDashboard'))
const FieldConflictsPage           = lazy(() => import('./pages/FieldConflictsPage'))
const DQDuplicatesPage             = lazy(() => import('./pages/DQDuplicatesPage'))
const OrphanPublicationsPage       = lazy(() => import('./pages/OrphanPublicationsPage'))
const EtlRevistasIndexPage         = lazy(() => import('./pages/EtlRevistasIndexPage'))
const EtlScopusPage                = lazy(() => import('./pages/EtlScopusPage'))
const EtlScimagoPage               = lazy(() => import('./pages/EtlScimagoPage'))
const EtlLatindexPage              = lazy(() => import('./pages/EtlLatindexPage'))
const EtlDoajPage                  = lazy(() => import('./pages/EtlDoajPage'))
const EtlOpenAlexPage              = lazy(() => import('./pages/EtlOpenAlexPage'))
const EtlIssnPortalPage            = lazy(() => import('./pages/EtlIssnPortalPage'))
const EtlScimagoScraperPage        = lazy(() => import('./pages/EtlScimagoScraperPage'))
const CentrosList                  = lazy(() => import('./pages/CentrosList'))
const CentroDetail                 = lazy(() => import('./pages/CentroDetail'))
const AutoresIndexPage             = lazy(() => import('./pages/AutoresIndexPage'))
const AuthorIdentityPage           = lazy(() => import('./pages/AuthorIdentityPage'))
const AuthorLinkingPage            = lazy(() => import('./pages/AuthorLinkingPage'))
const AuthorCollaborationPage      = lazy(() => import('./pages/AuthorCollaborationPage'))
const AuthorCoveragePage           = lazy(() => import('./pages/AuthorCoveragePage'))

export const router = createBrowserRouter([
  {
    // Ruta de autenticación · pantalla completa, fuera del layout con sidebar.
    path: '/login',
    element: <LoginPage />
  },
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
        path: 'grupos/centros',
        element: <CentrosList />
      },
      {
        path: 'grupos/centros/:id',
        element: <CentroDetail />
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
        path: 'procedimientos/revistas',
        element: <EtlRevistasIndexPage />
      },
      {
        path: 'procedimientos/revistas/scopus',
        element: <EtlScopusPage />
      },
      {
        path: 'procedimientos/revistas/scimago',
        element: <EtlScimagoPage />
      },
      {
        path: 'procedimientos/revistas/latindex',
        element: <EtlLatindexPage />
      },
      {
        path: 'procedimientos/revistas/doaj',
        element: <EtlDoajPage />
      },
      {
        path: 'procedimientos/revistas/openalex',
        element: <EtlOpenAlexPage />
      },
      {
        path: 'procedimientos/revistas/issn-portal',
        element: <EtlIssnPortalPage />
      },
      {
        path: 'procedimientos/revistas/scimago-scraper',
        element: <EtlScimagoScraperPage />
      },
      {
        path: 'procedimientos/autores',
        element: <AutoresIndexPage />
      },
      {
        path: 'procedimientos/autores/identidad',
        element: <AuthorIdentityPage />
      },
      {
        path: 'procedimientos/autores/vinculacion',
        element: <AuthorLinkingPage />
      },
      {
        path: 'procedimientos/autores/colaboracion',
        element: <AuthorCollaborationPage />
      },
      {
        path: 'procedimientos/autores/cobertura',
        element: <AuthorCoveragePage />
      },
      {
        path: '*',
        element: <NotFound />
      }
    ]
  }
])
