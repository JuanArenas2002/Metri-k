/**
 * Hooks - Central export file
 * All custom hooks exported from here for easy imports
 */

export { useResearcherProfile } from './useResearcherProfile';
export { useResearchers, type Author } from './useResearchers';
export { useDashboardData, default } from './useDashboardData';
export { useAuthorChartsAnalysis } from './useAuthorChartsAnalysis';
export { useAuthorInventory } from './useAuthorInventory';
export { useAuthorMetrics } from './useAuthorMetrics';
export { useUnifiedSync } from './useUnifiedSync';
export { usePublications } from './usePublications';
export { useAuthorIdsCoverage, type CoverageStats, type CoverageMetric } from './useAuthorIdsCoverage';
export { useEnrichByDoi } from './useEnrichByDoi';
export { useRevistaByIssn } from './useRevistaByIssn';
export { useRevistaSearch } from './useRevistaSearch';
export { useClasificacionQsAsjc } from './useClasificacionQsAsjc';
export { useCascadaFiltrada, type CascadaDerivada } from './useCascadaFiltrada';
export { useGrafoRelaciones } from './useGrafoRelaciones';
export { useInstitucionesCatalogo, useGruposCatalogo } from './useGrafoCatalogos';
