import { useState, useCallback } from 'react';
import { api } from '../services/api';
import { ICONS } from '../constants';
import type {
  ResearchGroup, Researcher, KPIMetric, SecondaryMetric,
  LineChartPoint, ODS, PublicationRead, ProduccionItem,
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

function adaptResearchers(raw: Raw[]): Researcher[] {
  return raw.map((r: Raw) => {
    const periodo = Array.isArray(r.periodos) && r.periodos.length > 0 ? r.periodos[0] : null;
    // Última categoría: lectura tolerante a varios nombres de campo / objeto anidado.
    const catRaw =
      r.categoria ?? r.ultima_categoria ?? r.categoria_actual ?? r.categoria_minciencias ?? null;
    const categoria =
      typeof catRaw === 'string'
        ? catRaw
        : (catRaw?.nombre ?? catRaw?.categoria ?? null);
    const identificadores = Array.isArray(r.identificadores)
      ? r.identificadores
          .map((i: Raw) => ({ tipo: String(i.tipo ?? ''), url: String(i.url ?? '') }))
          .filter((i: { url: string }) => i.url)
      : [];
    const redes_sociales = Array.isArray(r.redes_sociales)
      ? r.redes_sociales
          .map((s: Raw) => ({ red_social: String(s.red_social ?? ''), url: String(s.url ?? '') }))
          .filter((s: { url: string }) => s.url)
      : [];
    const periodos = Array.isArray(r.periodos)
      ? r.periodos.map((p: Raw) => ({
          fecha_inicio: p.fecha_inicio ?? null,
          fecha_fin: p.fecha_fin ?? null,
          estado: typeof p.estado === 'boolean' ? p.estado : null,
          tiempo_activo: p.tiempo_activo ?? null,
        }))
      : [];
    return {
      id:           String(r.integrante_id ?? r.id ?? ''),
      name:         String(r.nombre ?? r.name ?? ''),
      specialty:    String(r.vinculacion ?? r.specialty ?? r.especialidad ?? ''),
      hIndex:       Number(r.h_index ?? r.hIndex ?? 0),
      profileImage: r.profile_image ?? r.profileImage ?? undefined,
      active:       periodo ? (periodo.estado === true || periodo.fecha_fin === null) : undefined,
      timeActive:   periodo?.tiempo_activo ?? undefined,
      categoria:    categoria || null,
      identificadores,
      redes_sociales,
      periodos,
    };
  });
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
  const [trajectoryData, setTrajectoryData] = useState<LineChartPoint[]>([]);
  const [odsData, setOdsData] = useState<ODS[]>([]);
  const [groupsList, setGroupsList] = useState<GroupListItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [publications, setPublications] = useState<PublicationRead[]>([]);
  const [pubTotal, setPubTotal] = useState(0);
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

  // Una sola carga: el grupo más grande tiene ~120 publicaciones, así que la
  // tabla las pagina y filtra en cliente (DataTable) en vez de ir al servidor
  // por cada página.
  const fetchGroupPublications = useCallback(async (cod: string) => {
    if (!cod) return;
    setIsFetchingPubs(true);
    try {
      const data = await api.getPublicationsByGrupo(cod, { page: 1, page_size: 500 });
      setPublications(data.items ?? []);
      setPubTotal(data.total ?? 0);
    } catch {
      setPublications([]);
      setPubTotal(0);
    } finally {
      setIsFetchingPubs(false);
    }
  }, []);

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
    trajectoryData,
    odsData,
    groupsList,
    isLoading,
    error,
    publications,
    pubTotal,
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
    setTrajectoryData,
    setOdsData,
  };
};

