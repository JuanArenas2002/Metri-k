import { useState, useCallback } from 'react';
import { api } from '../services/api';
import { ICONS } from '../constants';
import type {
  ResearchGroup, Researcher, KPIMetric, SecondaryMetric,
  LineChartPoint, ChartDataPoint, ODS, PublicationRead, ProduccionItem,
} from '../types';

// ─── Adapters ────────────────────────────────────────────────────────────────

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Raw = Record<string, any>;

function adaptGroup(raw: Raw): ResearchGroup {
  const str = (v: unknown) => (v != null ? String(v) : '');
  const mes  = raw.mes_formacion  ? String(raw.mes_formacion).padStart(2, '0')  : '01';
  const anio = raw.anio_formacion ? String(raw.anio_formacion) : '';
  const createdDate = anio ? `01/${mes}/${anio}` : '';
  const location = [raw.ciudad, raw.departamento].filter(Boolean).join(', ');
  // institución: puede venir como array de objetos {nombre, avalado} o string
  const institucionRaw = raw.instituciones ?? raw.institution ?? raw.institucion;
  const institution = Array.isArray(institucionRaw)
    ? institucionRaw.map((i: Raw) => i.nombre ?? String(i)).join(' · ')
    : str(institucionRaw);

  // líneas: array de objetos {nombre, orden} o strings
  const lineasRaw = raw.lineas_investigacion ?? raw.lineas ?? raw.researchLines ?? [];
  const researchLines = Array.isArray(lineasRaw)
    ? lineasRaw.map((l: Raw) => typeof l === 'string' ? l : str(l.nombre ?? l))
    : [];

  // centros a los que pertenece el grupo (relación inversa centros_grupos)
  const centrosRaw = Array.isArray(raw.centros) ? raw.centros : [];
  const centros = centrosRaw.map((c: Raw) => ({
    id:     Number(c.id),
    codigo: str(c.codigo),
    nombre: str(c.nombre),
    siglas: c.siglas != null ? str(c.siglas) : null,
  }));

  return {
    id:          str(raw.id ?? raw.nro_gruplac),
    name:        str(raw.nombre ?? raw.name),
    code:        str(raw.cod_minciencias ?? raw.nro_gruplac ?? raw.code),
    leader:      str(raw.lider ?? raw.leader),
    category:    str(raw.clasificacion ?? raw.category),
    institution,
    location:    location || str(raw.location),
    center:      str(raw.centro ?? raw.center ?? ''),
    createdDate,
    area:        str(raw.area_conocimiento ?? raw.area ?? ''),
    groupLACUrl: str(raw.url_gruplac ?? raw.gruplac_url ?? ''),
    researchLines,
    website: raw.pagina_web ? str(raw.pagina_web) : undefined,
    email:   raw.email      ? str(raw.email)      : undefined,
    interinstitucional: raw.interinstitucional === true,
    nroGruplac: str(raw.nro_gruplac),
    centros,
  };
}

function adaptResearchers(raw: unknown[]): Researcher[] {
  return raw.map((r: Raw) => {
    const periodo = Array.isArray(r.periodos) && r.periodos.length > 0 ? r.periodos[0] : null;
    // Última categoría: lectura tolerante a varios nombres de campo / objeto anidado.
    const catRaw =
      r.categoria ?? r.ultima_categoria ?? r.categoria_actual ?? r.categoria_minciencias ?? null;
    const categoria =
      typeof catRaw === 'string'
        ? catRaw
        : (catRaw?.nombre ?? catRaw?.categoria ?? null);
    return {
      id:           String(r.integrante_id ?? r.id ?? ''),
      name:         String(r.nombre ?? r.name ?? ''),
      specialty:    String(r.vinculacion ?? r.specialty ?? r.especialidad ?? ''),
      hIndex:       Number(r.h_index ?? r.hIndex ?? 0),
      profileImage: r.profile_image ?? r.profileImage ?? undefined,
      active:       periodo ? (periodo.estado === true || periodo.fecha_fin === null) : undefined,
      timeActive:   periodo?.tiempo_activo ?? undefined,
      categoria:    categoria || null,
    };
  });
}

const PRODUCTION_GRADIENTS: Record<string, { from: string; to: string }> = {
  GNC:     { from: '#8E2DE2', to: '#4A00E0' },
  DTI:     { from: '#FF512F', to: '#DD2476' },
  'ASC+DPC': { from: '#1D976C', to: '#93F9B9' },
  ASC:     { from: '#1D976C', to: '#93F9B9' },
  DPC:     { from: '#1D976C', to: '#93F9B9' },
  FRH:     { from: '#F7971E', to: '#FFD200' },
};

function adaptProductions(raw: unknown[]): ChartDataPoint[] {
  return raw.map((item: Raw) => {
    const label = String(item.label ?? item.type ?? item.tipo ?? item.name ?? '');
    const value = Number(item.value ?? item.count ?? item.cantidad ?? 0);
    return { label, value, gradient: PRODUCTION_GRADIENTS[label] ?? { from: '#3B82F6', to: '#1E40AF' } };
  });
}

const ODS_META: Record<number, { icon: string; color: string }> = {
  1:  { icon: 'people',                  color: '#E5243B' },
  2:  { icon: 'nutrition',               color: '#DDA63A' },
  3:  { icon: 'medical_services',        color: '#4C9F38' },
  4:  { icon: 'school',                  color: '#C5192D' },
  5:  { icon: 'female',                  color: '#FF3A21' },
  6:  { icon: 'water_drop',              color: '#26BDE2' },
  7:  { icon: 'bolt',                    color: '#FCC30B' },
  8:  { icon: 'business_center',         color: '#A21942' },
  9:  { icon: 'precision_manufacturing', color: '#FD6925' },
  10: { icon: 'equalizer',               color: '#DD1367' },
  11: { icon: 'location_city',           color: '#FD9D24' },
  12: { icon: 'recycling',               color: '#BF8B2E' },
  13: { icon: 'cloud',                   color: '#3F7E44' },
  14: { icon: 'water',                   color: '#0A97D9' },
  15: { icon: 'forest',                  color: '#56C02B' },
  16: { icon: 'balance',                 color: '#00689D' },
  17: { icon: 'handshake',               color: '#19486A' },
};

function adaptODS(raw: unknown[]): ODS[] {
  return raw.map((item: Raw) => {
    const code = Number(item.ods_id ?? item.code ?? item.codigo ?? item.id ?? 0);
    const meta = ODS_META[code] ?? { icon: 'eco', color: '#64748B' };
    return {
      id: `ods-${code}`,
      code,
      title: String(item.title ?? item.titulo ?? item.nombre ?? `ODS ${code}`),
      icon: String(item.icon ?? meta.icon),
      color: String(item.color ?? meta.color),
      description: String(item.description ?? item.descripcion ?? ''),
    };
  });
}

function adaptMetrics(raw: Raw): { kpi: KPIMetric[]; secondary: SecondaryMetric[] } {
  const kpi: KPIMetric[] = [
    {
      id: 'kpi-01',
      label: 'Total de Productos',
      value: Number(raw.total_products ?? raw.totalProducts ?? raw.total_productos ?? 0),
      icon: ICONS.INVENTORY,
      period: 'Últ. 5 Años',
    },
    {
      id: 'kpi-02',
      label: 'Citaciones',
      value: Number(raw.total_citations ?? raw.totalCitations ?? raw.total_citas ?? 0),
      icon: ICONS.FORMAT_QUOTE,
      period: 'Últ. 5 Años',
    },
    {
      id: 'kpi-03',
      label: 'Índice H',
      value: Number(raw.h_index ?? raw.hIndex ?? raw.indice_h ?? 0),
      icon: ICONS.STAR,
      period: 'Prom. Investigadores',
    },
  ];

  const secondary: SecondaryMetric[] = [
    { id: 'sec-01', label: 'Nuevo\nConocimiento',    value: Number(raw.gnc ?? raw.new_knowledge ?? 0),        icon: ICONS.ARTICLE,     description: '' },
    { id: 'sec-02', label: 'Desarrollo\nTecnológico', value: Number(raw.dti ?? raw.tech_dev ?? 0),            icon: ICONS.ENGINEERING, description: '' },
    { id: 'sec-03', label: 'Apropiación\nSocial',     value: Number(raw.asc ?? raw.social_appropriation ?? 0), icon: ICONS.PUBLIC,      description: '' },
    { id: 'sec-04', label: 'Recurso\nHumano',         value: Number(raw.frh ?? raw.human_resource ?? 0),       icon: ICONS.SCHOOL,      description: '' },
    { id: 'sec-05', label: 'Proyectos\nActivos',      value: Number(raw.active_projects ?? raw.projects ?? 0), icon: ICONS.ASSIGNMENT,  description: '' },
  ];

  return { kpi, secondary };
}

// ─── Hook ────────────────────────────────────────────────────────────────────

export interface GroupListItem {
  id: string;
  name: string;
  code: string;
  category?: string;
}

export const useDashboardData = () => {
  const [group, setGroup] = useState<ResearchGroup | undefined>();
  const [researchers, setResearchers] = useState<Researcher[]>([]);
  const [kpiMetrics, setKpiMetrics] = useState<KPIMetric[]>([]);
  const [secondaryMetrics, setSecondaryMetrics] = useState<SecondaryMetric[]>([]);
  const [productionData, setProductionData] = useState<ChartDataPoint[]>([]);
  const [trajectoryData, setTrajectoryData] = useState<LineChartPoint[]>([]);
  const [odsData, setOdsData] = useState<ODS[]>([]);
  const [groupsList, setGroupsList] = useState<GroupListItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [publications, setPublications] = useState<PublicationRead[]>([]);
  const [pubTotal, setPubTotal] = useState(0);
  const [pubPage, setPubPage] = useState(1);
  const [pubPageSize] = useState(10);
  const [isFetchingPubs, setIsFetchingPubs] = useState(false);
  const [produccion, setProduccion] = useState<ProduccionItem[]>([]);
  const [isFetchingProduccion, setIsFetchingProduccion] = useState(false);

  const fetchProduccion = useCallback(async (cod: string) => {
    if (!cod) return;
    setIsFetchingProduccion(true);
    try {
      const data = await api.getGrupoProduccion(cod);
      setProduccion(Array.isArray(data?.produccion) ? data.produccion : []);
    } catch {
      setProduccion([]);
    } finally {
      setIsFetchingProduccion(false);
    }
  }, []);

  const fetchGroupPublications = useCallback(async (cod: string, page = 1) => {
    if (!cod) return;
    setIsFetchingPubs(true);
    try {
      const data = await api.getPublicationsByGrupo(cod, { page, page_size: pubPageSize });
      setPublications(data.items ?? []);
      setPubTotal(data.total ?? 0);
      setPubPage(data.page ?? page);
    } catch {
      setPublications([]);
      setPubTotal(0);
    } finally {
      setIsFetchingPubs(false);
    }
  }, [pubPageSize]);

  const fetchGroupsList = useCallback(async () => {
    try {
      const data = await api.getGrupalcGrupos();
      const list: GroupListItem[] = (Array.isArray(data) ? data : [])
        .map((g: Raw) => ({
          id:       String(g.id ?? ''),
          name:     String(g.nombre ?? g.name ?? ''),
          code:     String(g.nro_gruplac ?? g.id ?? ''),
          category: g.clasificacion ?? g.category ?? undefined,
        }));
      setGroupsList(list);
      return list;
    } catch {
      return [];
    }
  }, []);

  const fetchDashboardData = useCallback(async (cod: string) => {
    if (!cod) return;
    setIsLoading(true);
    setError(null);

    try {
      let grupoRaw: Raw;
      // cod_minciencias tiene formato CO... ; nro_gruplac es solo dígitos
      const isCodMinciencias = /^[A-Z]{2}/i.test(cod);
      if (isCodMinciencias) {
        grupoRaw = await api.getGrupalcGrupoByCod(cod);
      } else {
        grupoRaw = await api.getGrupalcGrupo(cod);
      }

      const groupData = adaptGroup(grupoRaw);
      const integrantes = Array.isArray(grupoRaw.integrantes) ? grupoRaw.integrantes : [];
      const researchersData = adaptResearchers(integrantes);

      setGroup(groupData);
      setResearchers(researchersData);

      // KPIs derivados de los datos ya disponibles
      // Solo investigadores activos (se excluyen los inactivos)
      const activeCount = researchersData.filter(r => r.active !== false).length;
      const instCount   = groupData.institution
        ? groupData.institution.split(' · ').filter(Boolean).length
        : 0;

      const grupoNumId = Number(grupoRaw.id);

      setKpiMetrics([
        { id: 'kpi-01', label: 'Investigadores', value: activeCount,                    icon: ICONS.PERSON,          period: 'Activos' },
        { id: 'kpi-02', label: 'Líneas',          value: groupData.researchLines.length, icon: ICONS.SCIENCE,         period: 'De investigación' },
        { id: 'kpi-03', label: 'Instituciones',   value: instCount,                      icon: ICONS.ACCOUNT_BALANCE, period: 'Vinculadas' },
      ]);

      setSecondaryMetrics([]);

      // Contratados — se carga en segundo plano y actualiza la KPI de Investigadores
      if (!isNaN(grupoNumId)) {
        api.getGrupalcGrupoContratados(grupoNumId)
          .then(({ contratados }) => {
            setKpiMetrics((prev) =>
              prev.map((m) =>
                m.id === 'kpi-01'
                  ? { ...m, secondaryValue: contratados, secondaryPeriod: 'Contratados' }
                  : m,
              ),
            );
          })
          .catch(() => { /* silencioso si la API externa no está disponible */ });
      }

      // Publicaciones del grupo (usa cod_minciencias del grupo ya adaptado)
      if (groupData.code) {
        fetchGroupPublications(groupData.code);
      }

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error cargando datos del grupo');
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    group,
    researchers,
    kpiMetrics,
    secondaryMetrics,
    productionData,
    trajectoryData,
    odsData,
    groupsList,
    isLoading,
    error,
    publications,
    pubTotal,
    pubPage,
    pubPageSize,
    isFetchingPubs,
    produccion,
    isFetchingProduccion,
    fetchDashboardData,
    fetchGroupsList,
    fetchGroupPublications,
    fetchProduccion,
    setGroup,
    setResearchers,
    setKpiMetrics,
    setSecondaryMetrics,
    setProductionData,
    setTrajectoryData,
    setOdsData,
  };
};

export default useDashboardData;
