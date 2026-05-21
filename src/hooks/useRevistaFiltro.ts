import { useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';
import type { AreaTematica, RevistaFiltroItem } from '../types';

export const COBERTURA_MIN  = 1800;
export const COBERTURA_MAX  = new Date().getFullYear();
export const APC_MAX_LIMIT  = 10_000;

export interface FiltroState {
  areas: string[];
  tipo: string;
  open_access: boolean | null;
  frecuencia: string;
  cobertura_desde: number;
  cobertura_hasta: number;
  apc_min: number;
  apc_max: number;
  pais: string;
}

export const FILTRO_INICIAL: FiltroState = {
  areas: [],
  tipo: '',
  open_access: null,
  frecuencia: '',
  cobertura_desde: COBERTURA_MIN,
  cobertura_hasta: COBERTURA_MAX,
  apc_min: 0,
  apc_max: APC_MAX_LIMIT,
  pais: '',
};

export const LIMIT = 50;

export function useRevistaFiltro() {
  const [areasDisponibles, setAreasDisponibles] = useState<AreaTematica[]>([]);
  const [loadingAreas, setLoadingAreas]         = useState(true);
  const [errorAreas, setErrorAreas]             = useState<string | null>(null);
  const [tiposDisponibles, setTiposDisponibles]             = useState<string[]>([]);
  const [frecuenciasDisponibles, setFrecuenciasDisponibles] = useState<string[]>([]);
  const [paisesDisponibles, setPaisesDisponibles]           = useState<string[]>([]);
  const [filtro, setFiltro]                     = useState<FiltroState>(FILTRO_INICIAL);
  const [filtroAplicado, setFiltroAplicado]     = useState<FiltroState>(FILTRO_INICIAL);
  const [resultados, setResultados]             = useState<RevistaFiltroItem[]>([]);
  const [total, setTotal]                       = useState(0);
  const [offset, setOffset]                     = useState(0);
  const [loading, setLoading]                   = useState(false);
  const [error, setError]                       = useState<string | null>(null);
  const [buscado, setBuscado]                   = useState(false);

  function cargarAreas() {
    setLoadingAreas(true);
    setErrorAreas(null);
    api.getAreas()
      .then((data: unknown) => {
        let areas: AreaTematica[] = [];
        if (Array.isArray(data)) {
          areas = data as AreaTematica[];
        } else if (data && typeof data === 'object') {
          const d = data as Record<string, unknown>;
          const list = d.areas ?? d.items ?? d.data ?? d.results;
          if (Array.isArray(list)) areas = list as AreaTematica[];
        }
        setAreasDisponibles(areas);
        setLoadingAreas(false);
      })
      .catch((e: unknown) => {
        setErrorAreas(e instanceof Error ? e.message : 'Error al cargar áreas');
        setLoadingAreas(false);
      });
  }

  useEffect(() => {
    cargarAreas();
    api.getTipos()
      .then((data: unknown) => {
        const list = (data as Record<string, unknown>)?.tipos;
        if (Array.isArray(list)) {
          const tipos = list as string[];
          tipos.sort((a, b) => {
            if (a.toLowerCase() === 'journal') return -1;
            if (b.toLowerCase() === 'journal') return 1;
            return a.localeCompare(b);
          });
          setTiposDisponibles(tipos);
        }
      })
      .catch(() => {});
    api.getFrecuencias()
      .then((data: unknown) => {
        const list = (data as Record<string, unknown>)?.frecuencias;
        if (Array.isArray(list)) setFrecuenciasDisponibles(list as string[]);
      })
      .catch(() => {});
    api.getPaises()
      .then((data: unknown) => {
        const list = (data as Record<string, unknown>)?.paises;
        if (Array.isArray(list)) setPaisesDisponibles(list as string[]);
      })
      .catch(() => {});
  }, []);

  const ejecutarBusqueda = useCallback(async (f: FiltroState, off: number) => {
    setLoading(true);
    setError(null);
    try {
      const params: Record<string, string | number | boolean> = {
        limit: LIMIT,
        offset: off,
      };
      if (f.areas.length > 0)          params.areas           = f.areas.join(';');
      if (f.tipo)                       params.tipo            = f.tipo;
      if (f.open_access !== null)       params.open_access     = f.open_access;
      if (f.frecuencia)                 params.frecuencia      = f.frecuencia;
      if (f.pais)                       params.pais            = f.pais;
      if (f.cobertura_desde > COBERTURA_MIN)  params.cobertura_desde = f.cobertura_desde;
      if (f.cobertura_hasta < COBERTURA_MAX)  params.cobertura_hasta = f.cobertura_hasta;
      if (f.apc_min > 0)                params.apc_min         = f.apc_min;
      if (f.apc_max < APC_MAX_LIMIT)    params.apc_max         = f.apc_max;

      const data = await api.filtrarRevistas(params);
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

  function limpiarFiltros() {
    setFiltro(FILTRO_INICIAL);
    setFiltroAplicado(FILTRO_INICIAL);
    setResultados([]);
    setTotal(0);
    setOffset(0);
    setBuscado(false);
    setError(null);
  }

  function irPagina(nuevoOffset: number) {
    setOffset(nuevoOffset);
    ejecutarBusqueda(filtroAplicado, nuevoOffset);
  }

  return {
    areasDisponibles,
    loadingAreas,
    errorAreas,
    cargarAreas,
    tiposDisponibles,
    frecuenciasDisponibles,
    paisesDisponibles,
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
    limpiarFiltros,
    irPagina,
  };
}
