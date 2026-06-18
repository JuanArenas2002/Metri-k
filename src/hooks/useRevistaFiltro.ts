import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { api } from '../services/api';
import type { QsBroadArea, RevistaFiltroItem, ClasificacionSeleccion } from '../types';

export const QS_BROAD_IDS_VALIDOS = [1, 2, 3, 4, 5] as const;
const QS_BROAD_IDS_SET = new Set<number>(QS_BROAD_IDS_VALIDOS);
export type QsBroadId = typeof QS_BROAD_IDS_VALIDOS[number];

export const COBERTURA_MIN  = 1800;
export const COBERTURA_MAX  = new Date().getFullYear();
export const APC_MAX_LIMIT  = 10_000;

export const CUARTILES_VALIDOS = ['Q1', 'Q2', 'Q3', 'Q4'] as const;
const CUARTILES_SET = new Set<string>(CUARTILES_VALIDOS);
export type Cuartil = typeof CUARTILES_VALIDOS[number];

const EDITORIAL_DEBOUNCE_MS = 300;
const EDITORIAL_LIMIT       = 20;

export interface FiltroState {
  clasificacion: ClasificacionSeleccion;
  tipo: string;
  open_access: boolean | null;
  frecuencia: string;
  cobertura_desde: number;
  cobertura_hasta: number;
  apc_min: number;
  apc_max: number;
  pais: string;
  cuartil: Cuartil[];
  editorial: string;
  qsBroadIds: QsBroadId[];
}

function sanitizeQsBroadIds(raw: unknown): QsBroadId[] {
  if (!Array.isArray(raw)) return [];
  const out: QsBroadId[] = [];
  const seen = new Set<number>();
  for (const v of raw) {
    const n = typeof v === 'number' ? v : Number(v);
    if (!Number.isInteger(n)) continue;
    if (!QS_BROAD_IDS_SET.has(n)) continue;
    if (seen.has(n)) continue;
    seen.add(n);
    out.push(n as QsBroadId);
  }
  return out;
}

const FILTRO_INICIAL: FiltroState = {
  clasificacion: { broadIds: [], subjectIds: [], asjcCodes: [] },
  tipo: '',
  open_access: null,
  frecuencia: '',
  cobertura_desde: COBERTURA_MIN,
  cobertura_hasta: COBERTURA_MAX,
  apc_min: 0,
  apc_max: APC_MAX_LIMIT,
  pais: '',
  cuartil: [],
  editorial: '',
  qsBroadIds: [],
};

const LIMIT = 50;

function normalizeCuartiles(raw: unknown): Cuartil[] {
  if (!Array.isArray(raw)) return [];
  const out: Cuartil[] = [];
  for (const v of raw) {
    if (typeof v !== 'string') continue;
    const u = v.toUpperCase();
    if (CUARTILES_SET.has(u)) {
      out.push(u as Cuartil);
    }
  }
  return out;
}

function isAbortError(e: unknown): boolean {
  if (!e || typeof e !== 'object') return false;
  const err = e as { name?: string; code?: string; message?: string };
  return err.name === 'CanceledError' || err.name === 'AbortError' || err.code === 'ERR_CANCELED';
}

export function useRevistaFiltro() {
  const [tiposDisponibles, setTiposDisponibles]             = useState<string[]>([]);
  const [frecuenciasDisponibles, setFrecuenciasDisponibles] = useState<string[]>([]);
  const [paisesDisponibles, setPaisesDisponibles]           = useState<string[]>([]);
  const [cuartilesDisponibles, setCuartilesDisponibles]     = useState<Cuartil[]>([]);
  const [qsBroadAreasDisponibles, setQsBroadAreasDisponibles] = useState<QsBroadArea[]>([]);
  const [loadingQsBroad, setLoadingQsBroad]                 = useState(true);
  const [errorQsBroad, setErrorQsBroad]                     = useState<string | null>(null);
  const [conteoPorFrecuencia, setConteoPorFrecuencia]       = useState<Record<string, number>>({});

  // Editorial search-as-you-type state
  const [editorialSugerencias, setEditorialSugerencias] = useState<string[]>([]);
  const [editorialLoading,     setEditorialLoading]     = useState(false);
  const [editorialError,       setEditorialError]       = useState<string | null>(null);
  const editorialAbortRef    = useRef<AbortController | null>(null);
  const editorialDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const conteosAbortRef    = useRef<AbortController | null>(null);
  const conteosDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [filtro, setFiltro]                     = useState<FiltroState>(FILTRO_INICIAL);
  const [filtroAplicado, setFiltroAplicado]     = useState<FiltroState>(FILTRO_INICIAL);
  const [resultados, setResultados]             = useState<RevistaFiltroItem[]>([]);
  const [total, setTotal]                       = useState(0);
  const [offset, setOffset]                     = useState(0);
  const [loading, setLoading]                   = useState(false);
  const [error, setError]                       = useState<string | null>(null);
  const [buscado, setBuscado]                   = useState(false);

  // Excel export state
  const [exportando,      setExportando]      = useState(false);
  const [exportError,     setExportError]     = useState<string | null>(null);
  const [exportSlow,      setExportSlow]      = useState(false);

  const cargarQsBroad = useCallback(() => {
    setLoadingQsBroad(true);
    setErrorQsBroad(null);
    api.getQsBroadAreas()
      .then(list => {
        setQsBroadAreasDisponibles(list);
        setLoadingQsBroad(false);
      })
      .catch((e: unknown) => {
        setErrorQsBroad(e instanceof Error ? e.message : 'Error al cargar QS Broad Areas');
        setLoadingQsBroad(false);
      });
  }, []);

  useEffect(() => {
    cargarQsBroad();
    Promise.all([
      api.getTipos().catch(() => null),
      api.getFrecuencias().catch(() => null),
      api.getPaises().catch(() => null),
      api.getCuartiles().catch(() => null),
    ]).then(([tiposData, frecData, paisData, cuartData]) => {
      const tiposList = (tiposData as Record<string, unknown> | null)?.tipos;
      if (Array.isArray(tiposList)) {
        const tipos = tiposList as string[];
        tipos.sort((a, b) => {
          if (a.toLowerCase() === 'journal') return -1;
          if (b.toLowerCase() === 'journal') return 1;
          return a.localeCompare(b);
        });
        setTiposDisponibles(tipos);
      }
      const frecList = (frecData as Record<string, unknown> | null)?.frecuencias;
      if (Array.isArray(frecList)) setFrecuenciasDisponibles(frecList as string[]);
      const paisList = (paisData as Record<string, unknown> | null)?.paises;
      if (Array.isArray(paisList)) setPaisesDisponibles(paisList as string[]);
      const cuartList = normalizeCuartiles(cuartData);
      setCuartilesDisponibles(cuartList.length > 0 ? cuartList : [...CUARTILES_VALIDOS]);
    });
  }, []);

  // ── Editorial autocompletado (server-side) ─────────────────────────────────
  const runEditorialFetch = useCallback(async (q: string) => {
    editorialAbortRef.current?.abort();
    const ctrl = new AbortController();
    editorialAbortRef.current = ctrl;
    setEditorialLoading(true);
    setEditorialError(null);
    try {
      const data = await api.getEditoriales(q, EDITORIAL_LIMIT, ctrl.signal);
      if (ctrl.signal.aborted) return;
      setEditorialSugerencias(data);
    } catch (e: unknown) {
      if (isAbortError(e)) return;
      setEditorialSugerencias([]);
      setEditorialError(e instanceof Error ? e.message : 'Error al buscar editoriales');
    } finally {
      if (!ctrl.signal.aborted) setEditorialLoading(false);
    }
  }, []);

  const buscarEditoriales = useCallback((q: string, opts?: { immediate?: boolean }) => {
    if (editorialDebounceRef.current) {
      clearTimeout(editorialDebounceRef.current);
      editorialDebounceRef.current = null;
    }
    if (opts?.immediate) {
      runEditorialFetch(q);
      return;
    }
    editorialDebounceRef.current = setTimeout(() => {
      runEditorialFetch(q);
    }, EDITORIAL_DEBOUNCE_MS);
  }, [runEditorialFetch]);

  // Cleanup pending debounce / inflight request on unmount
  useEffect(() => () => {
    if (editorialDebounceRef.current) clearTimeout(editorialDebounceRef.current);
    editorialAbortRef.current?.abort();
    if (conteosDebounceRef.current) clearTimeout(conteosDebounceRef.current);
    conteosAbortRef.current?.abort();
  }, []);

  const fetchConteoPorFrecuencia = useCallback(async (f: FiltroState) => {
    conteosAbortRef.current?.abort();
    const ctrl = new AbortController();
    conteosAbortRef.current = ctrl;

    let qsBroad: number[] | undefined;
    let qsSubject: number[] | undefined;
    let asjcCode: string[] | undefined;
    if (f.clasificacion.asjcCodes.length > 0) {
      asjcCode = f.clasificacion.asjcCodes;
    } else if (f.clasificacion.subjectIds.length > 0) {
      qsSubject = f.clasificacion.subjectIds;
    } else if (f.clasificacion.broadIds.length > 0) {
      qsBroad = f.clasificacion.broadIds;
    }

    try {
      const data = await api.getConteoPorFrecuencia(
        {
          tipo: f.tipo || undefined,
          open_access: f.open_access !== null ? f.open_access : undefined,
          pais: f.pais || undefined,
          cobertura_desde: f.cobertura_desde > COBERTURA_MIN ? f.cobertura_desde : undefined,
          cobertura_hasta: f.cobertura_hasta < COBERTURA_MAX ? f.cobertura_hasta : undefined,
          apc_min: f.apc_min > 0 ? f.apc_min : undefined,
          apc_max: f.apc_max < APC_MAX_LIMIT ? f.apc_max : undefined,
          cuartil: f.cuartil.length > 0 ? f.cuartil : undefined,
          editorial: f.editorial.trim() || undefined,
          qs_broad: qsBroad?.length ? qsBroad : undefined,
          qs_subject: qsSubject?.length ? qsSubject : undefined,
          asjc_code: asjcCode?.length ? asjcCode : undefined,
        },
        ctrl.signal,
      );
      if (ctrl.signal.aborted) return;
      const map: Record<string, number> = {};
      for (const item of data.conteos) {
        map[item.frecuencia] = item.cantidad;
      }
      setConteoPorFrecuencia(map);
    } catch (e: unknown) {
      if (isAbortError(e)) return;
      // conteos no son críticos, fallo silencioso
    }
  }, []);

  // Key estable que ignora frecuencia — cambia solo si cambia algo que afecta los conteos.
  // useMemo produce un string primitivo: React lo compara con === → safe en StrictMode.
  const conteosKey = useMemo(
    () => JSON.stringify({
      tipo: filtro.tipo,
      open_access: filtro.open_access,
      cobertura_desde: filtro.cobertura_desde,
      cobertura_hasta: filtro.cobertura_hasta,
      apc_min: filtro.apc_min,
      apc_max: filtro.apc_max,
      pais: filtro.pais,
      cuartil: filtro.cuartil,
      editorial: filtro.editorial,
      clasificacion: filtro.clasificacion,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      filtro.tipo, filtro.open_access,
      filtro.cobertura_desde, filtro.cobertura_hasta,
      filtro.apc_min, filtro.apc_max,
      filtro.pais, filtro.editorial,
      // arrays/objetos: useMemo recomputa si cambia referencia,
      // pero conteosKey (string) solo cambia si cambia contenido
      filtro.cuartil, filtro.clasificacion,
    ],
  );

  useEffect(() => {
    if (conteosDebounceRef.current) clearTimeout(conteosDebounceRef.current);
    conteosDebounceRef.current = setTimeout(() => {
      fetchConteoPorFrecuencia(filtro);
    }, 300);
    return () => {
      if (conteosDebounceRef.current) {
        clearTimeout(conteosDebounceRef.current);
        conteosDebounceRef.current = null;
      }
    };
  // fetchConteoPorFrecuencia es estable (useCallback [])
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conteosKey]);

  const ejecutarBusqueda = useCallback(async (f: FiltroState, off: number) => {
    setLoading(true);
    setError(null);

    const cuartilesValidos = f.cuartil.filter((q): q is Cuartil =>
      (CUARTILES_VALIDOS as readonly string[]).includes(q)
    );
    if (cuartilesValidos.length !== f.cuartil.length) {
      setError('Cuartil inválido. Solo Q1, Q2, Q3, Q4.');
      setLoading(false);
      return;
    }

    try {
      const editorialTrim = f.editorial.trim();
      const qsBroadSan = sanitizeQsBroadIds(f.qsBroadIds);
      
      // Calcular parámetro de clasificación (solo el nivel más fino)
      let qsBroad: number[] | undefined;
      let qsSubject: number[] | undefined;
      let asjcCode: string[] | undefined;
      
      if (f.clasificacion.asjcCodes.length > 0) {
        asjcCode = f.clasificacion.asjcCodes;
      } else if (f.clasificacion.subjectIds.length > 0) {
        qsSubject = f.clasificacion.subjectIds;
      } else if (f.clasificacion.broadIds.length > 0) {
        qsBroad = f.clasificacion.broadIds;
      }

      const data = await api.filtrarRevistas({
        limit: LIMIT,
        offset: off,
        tipo: f.tipo || undefined,
        open_access: f.open_access !== null ? f.open_access : undefined,
        frecuencia: f.frecuencia || undefined,
        pais: f.pais || undefined,
        cobertura_desde: f.cobertura_desde > COBERTURA_MIN ? f.cobertura_desde : undefined,
        cobertura_hasta: f.cobertura_hasta < COBERTURA_MAX ? f.cobertura_hasta : undefined,
        apc_min: f.apc_min > 0 ? f.apc_min : undefined,
        apc_max: f.apc_max < APC_MAX_LIMIT ? f.apc_max : undefined,
        cuartil: cuartilesValidos.length > 0 ? cuartilesValidos : undefined,
        editorial: editorialTrim || undefined,
        qs_broad: qsBroad?.length ? qsBroad : undefined,
        qs_subject: qsSubject?.length ? qsSubject : undefined,
        asjc_code: asjcCode?.length ? asjcCode : undefined,
      });
      const lista = data.resultados ?? data.revistas ?? data.items ?? data.results ?? data.data ?? [];
      const resultsList: RevistaFiltroItem[] = Array.isArray(lista) ? lista : [];
      setResultados(resultsList);
      const realTotal = typeof data.total === 'number' && data.total > 0
        ? data.total
        : resultsList.length;
      setTotal(realTotal);
      setBuscado(true);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Error al filtrar revistas');
      setResultados([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, []);

  function aplicarFiltros() {
    setFiltroAplicado(filtro);
    setOffset(0);
    ejecutarBusqueda(filtro, 0);
  }

  function setFiltroYAplicar(updater: (prev: FiltroState) => FiltroState) {
    setFiltro(prev => {
      const next = updater(prev);
      setFiltroAplicado(next);
      setOffset(0);
      ejecutarBusqueda(next, 0);
      return next;
    });
  }

  function limpiarFiltros() {
    if (editorialDebounceRef.current) clearTimeout(editorialDebounceRef.current);
    editorialAbortRef.current?.abort();
    setFiltro(FILTRO_INICIAL);
    setFiltroAplicado(FILTRO_INICIAL);
    setResultados([]);
    setTotal(0);
    setOffset(0);
    setBuscado(false);
    setError(null);
    setEditorialSugerencias([]);
    setEditorialError(null);
    setEditorialLoading(false);
  }

  function irPagina(nuevoOffset: number) {
    setOffset(nuevoOffset);
    ejecutarBusqueda(filtroAplicado, nuevoOffset);
  }

  /**
   * Indica si los filtros aplicados incluyen alguno NO soportado aún por
   * /revistas/filtrar/excel (qs_broad, qs_subject, asjc_code, cuartil, editorial).
   * El caller los omite al construir la URL, pero esto permite avisar al usuario.
   */
  const exportFiltrosIgnorados = (() => {
    const f = filtroAplicado;
    const ignorados: string[] = [];
    if (f.clasificacion.broadIds.length   > 0) ignorados.push('QS Broad');
    if (f.clasificacion.subjectIds.length > 0) ignorados.push('QS Subject');
    if (f.clasificacion.asjcCodes.length  > 0) ignorados.push('ASJC');
    if (f.cuartil.length > 0)                  ignorados.push('Cuartil');
    if (f.editorial.trim())                    ignorados.push('Editorial');
    return ignorados;
  })();

  const exportarExcel = useCallback(async (): Promise<void> => {
    if (exportando) return;
    setExportando(true);
    setExportError(null);
    setExportSlow(false);

    // Aviso si la descarga supera ~30s
    const slowTimer = setTimeout(() => setExportSlow(true), 30_000);

    try {
      const f = filtroAplicado;
      // Solo enviamos los filtros soportados por el endpoint /excel.
      const blob = await api.exportarRevistasExcel({
        tipo:            f.tipo || undefined,
        open_access:     f.open_access !== null ? f.open_access : undefined,
        frecuencia:      f.frecuencia || undefined,
        pais:            f.pais || undefined,
        cobertura_desde: f.cobertura_desde > COBERTURA_MIN ? f.cobertura_desde : undefined,
        cobertura_hasta: f.cobertura_hasta < COBERTURA_MAX ? f.cobertura_hasta : undefined,
        apc_min:         f.apc_min > 0                ? f.apc_min : undefined,
        apc_max:         f.apc_max < APC_MAX_LIMIT    ? f.apc_max : undefined,
      });

      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'revistas_filtradas.xlsx';
      a.style.display = 'none';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (e: unknown) {
      setExportError(e instanceof Error ? e.message : 'No se pudo generar el Excel, intenta de nuevo');
    } finally {
      clearTimeout(slowTimer);
      setExportSlow(false);
      setExportando(false);
    }
  }, [filtroAplicado, exportando]);

  return {
    tiposDisponibles,
    frecuenciasDisponibles,
    conteoPorFrecuencia,
    paisesDisponibles,
    cuartilesDisponibles,
    qsBroadAreasDisponibles,
    loadingQsBroad,
    errorQsBroad,
    cargarQsBroad,
    // Editorial search-as-you-type
    editorialSugerencias,
    editorialLoading,
    editorialError,
    buscarEditoriales,
    filtro,
    setFiltro,
    filtroAplicado,
    resultados,
    total,
    offset,
    limit: LIMIT,
    loading,
    error,
    buscado,
    aplicarFiltros,
    setFiltroYAplicar,
    limpiarFiltros,
    irPagina,
    // Excel export
    exportarExcel,
    exportando,
    exportError,
    exportSlow,
    exportFiltrosIgnorados,
  };
}
