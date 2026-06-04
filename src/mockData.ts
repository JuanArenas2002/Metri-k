import { ICONS, ODS_ITEMS } from './constants';
import type { ResearchGroup, Researcher, KPIMetric, SecondaryMetric, ChartDataPoint, LineChartPoint } from './types';

/**
 * EJEMPLO: Datos de Prueba para el Dashboard
 * Este archivo muestra cómo estructurar datos para que coincidan con los tipos esperados
 * Úsalo para testing antes de conectar a la API
 */

// ============================================================================
// DATOS DE EJEMPLO: GRUPO DE INVESTIGACIÓN
// ============================================================================

export const mockResearchGroup: ResearchGroup = {
  id: 'CO0060942',
  name: 'Nefrología',
  code: 'CO0060942',
  leader: 'Gustavo Aroca Martínez',
  category: 'A1',
  institution: 'Universidad Simón Bolívar',
  location: 'Barranquilla',
  center: 'Centro de Investigaciones en Ciencias de la Salud (CICS)',
  createdDate: '01/01/2000',
  area: 'Ciencias Médicas de la Salud',
  groupLACUrl: 'https://scienti.minciencias.gov.co/cvlac/visualizador/generarCurriculoCv.do?cod_rh=0001234567',
  researchLines: [
    'Nefrogeriatría',
    'Fisiología Renal',
    'Nefrología Crítica',
    'Nefropatía Diabética',
    'Nefropediatría',
    'Trasplante Renal',
    'Enfermedades Glomerulares',
  ],
  interinstitucional: false,
  nroGruplac: '0001234567',
  centros: [
    { id: 1, codigo: 'CICS-001', nombre: 'Centro de Investigaciones en Ciencias de la Salud', siglas: 'CICS' },
  ],
};

// ============================================================================
// DATOS DE EJEMPLO: INVESTIGADORES
// ============================================================================

export const mockResearchers: Researcher[] = [
  {
    id: 'R001',
    name: 'Dr. Gustavo Aroca Martínez',
    specialty: 'Nefrología Clínica',
    hIndex: 25,
    profileImage: undefined,
  },
  {
    id: 'R002',
    name: 'Dr. Carlos Quidoz',
    specialty: 'Especialista en Nefrología',
    hIndex: 18,
    profileImage: undefined,
  },
  {
    id: 'R003',
    name: 'Dra. Maria Montes',
    specialty: 'Investigadora en Enfermedad Renal',
    hIndex: 16,
    profileImage: undefined,
  },
  {
    id: 'R004',
    name: 'Dr. Jose Plata',
    specialty: 'Nefrología Crítica',
    hIndex: 14,
    profileImage: undefined,
  },
  {
    id: 'R005',
    name: 'Dra. Mariana Ríos',
    specialty: 'Bioinformática Médica',
    hIndex: 12,
    profileImage: undefined,
  },
];

// ============================================================================
// DATOS DE EJEMPLO: MÉTRICAS KPI PRINCIPALES
// ============================================================================

export const mockKPIMetrics: KPIMetric[] = [
  {
    id: 'kpi-01',
    label: 'Total de Productos',
    value: 450,
    icon: ICONS.INVENTORY,
    period: 'Últ. 5 Años',
    trend: 12,
  },
  {
    id: 'kpi-02',
    label: 'Citaciones',
    value: 1500,
    icon: ICONS.FORMAT_QUOTE,
    period: 'Últ. 5 Años',
    trend: 8,
  },
  {
    id: 'kpi-03',
    label: 'Índice H',
    value: 25,
    icon: ICONS.STAR,
    period: 'Promedio Investigadores',
    trend: 5,
  },
];

// ============================================================================
// DATOS DE EJEMPLO: MÉTRICAS SECUNDARIAS
// ============================================================================

export const mockSecondaryMetrics: SecondaryMetric[] = [
  {
    id: 'sec-01',
    label: 'Nuevo\nConocimiento',
    value: 148,
    icon: ICONS.ARTICLE,
    description: 'Artículos científicos publicados',
  },
  {
    id: 'sec-02',
    label: 'Desarrollo\nTecnológico',
    value: 37,
    icon: ICONS.ENGINEERING,
    description: 'Patentes y tecnologías desarrolladas',
  },
  {
    id: 'sec-03',
    label: 'Apropiación\nSocial',
    value: 52,
    icon: ICONS.PUBLIC,
    description: 'Proyectos de impacto social',
  },
  {
    id: 'sec-04',
    label: 'Recurso\nHumano',
    value: 26,
    icon: ICONS.SCHOOL,
    description: 'Estudiantes formados y becarios',
  },
  {
    id: 'sec-05',
    label: 'Proyectos\nActivos',
    value: 15,
    icon: ICONS.ASSIGNMENT,
    description: 'Proyectos de investigación en curso',
  },
];

// ============================================================================
// DATOS DE EJEMPLO: GRÁFICO DE BARRAS - PRODUCCIÓN POR TIPOLOGÍA
// ============================================================================

export const mockProductionData: ChartDataPoint[] = [
  {
    label: 'GNC',
    value: 148,
    gradient: {
      from: '#8E2DE2',
      to: '#4A00E0',
    },
  },
  {
    label: 'DTI',
    value: 37,
    gradient: {
      from: '#FF512F',
      to: '#DD2476',
    },
  },
  {
    label: 'ASC+DPC',
    value: 52,
    gradient: {
      from: '#1D976C',
      to: '#93F9B9',
    },
  },
  {
    label: 'FRH',
    value: 26,
    gradient: {
      from: '#F7971E',
      to: '#FFD200',
    },
  },
];

// ============================================================================
// DATOS DE EJEMPLO: GRÁFICO DE LÍNEAS - TRAYECTORIA HISTÓRICA
// ============================================================================

export const mockTrajectoryData: LineChartPoint[] = [
  { year: '2013', category: 'D', value: 1 },
  { year: '2014', category: 'D', value: 1 },
  { year: '2015', category: 'D', value: 1 },
  { year: '2017', category: 'C', value: 3 },
  { year: '2018', category: 'B', value: 2 },
  { year: '2021', category: 'A1', value: 1 },
];

// ============================================================================
// DATOS DE EJEMPLO: ODS (OBJETIVOS SOSTENIBLES)
// ============================================================================

export const mockODSData = ODS_ITEMS;

// ============================================================================
// FUNCIÓN PARA USAR TODO JUNTO EN TU COMPONENTE
// ============================================================================

export const mockDashboardData = {
  group: mockResearchGroup,
  researchers: mockResearchers,
  kpiMetrics: mockKPIMetrics,
  secondaryMetrics: mockSecondaryMetrics,
  productionData: mockProductionData,
  trajectoryData: mockTrajectoryData,
  odsData: mockODSData,
};

// ============================================================================
// EJEMPLO: Cómo usar estos datos en tu componente
// ============================================================================

/**
 * OPCIÓN 1: Usar en useDashboardData
 * 
 * En src/hooks/useDashboardData.ts, dentro de fetchDashboardData:
 * 
 * const fetchDashboardData = useCallback(async (groupId?: string) => {
 *   // DEBUG: Usar datos de prueba
 *   if (process.env.NODE_ENV === 'development') {
 *     setGroup(mockResearchGroup);
 *     setResearchers(mockResearchers);
 *     setKpiMetrics(mockKPIMetrics);
 *     // ... etc
 *     return;
 *   }
 *   
 *   // PRODUCCIÓN: Usar API real
 *   try {
 *     const response = await fetch(`/api/groups/${groupId}`);
 *     // ...
 *   } catch (err) {
 *     // ...
 *   }
 * }, []);
 */

/**
 * OPCIÓN 2: Usar directamente en GroupsDashboard para testing
 * 
 * import { mockDashboardData } from '../mockData';
 * import { useDashboardData } from '../hooks';
 * 
 * const GroupsDashboard = () => {
 *   const {
 *     group = mockDashboardData.group,
 *     researchers = mockDashboardData.researchers,
 *     // ...
 *   } = useDashboardData();
 *   
 *   return (
 *     <GroupHeaderSection
 *       group={group}
 *       researchers={researchers}
 *     />
 *   );
 * };
 */

/**
 * OPCIÓN 3: Crear un context provider con toggle para modos
 * 
 * if (USE_MOCK_DATA) {
 *   return mockDashboardData;
 * }
 * return realApiData;
 */
