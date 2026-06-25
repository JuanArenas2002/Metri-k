import { useEffect, useRef, useState } from 'react';
import axios from 'axios';
import { api } from '../services/api';
import type { ComboboxOption } from '@juanarenas31/metrik-ui/command';

/** Extrae un array desde respuestas en distintas formas ({data}/{items}/array). */
function toArray(res: unknown): unknown[] {
  if (Array.isArray(res)) return res;
  if (res && typeof res === 'object') {
    const r = res as Record<string, unknown>;
    for (const k of ['data', 'items', 'results', 'instituciones', 'grupos']) {
      if (Array.isArray(r[k])) return r[k] as unknown[];
    }
  }
  return [];
}

export interface CatalogoState {
  options: ComboboxOption[];
  isLoading: boolean;
  error: string | null;
}

const EMPTY: CatalogoState = { options: [], isLoading: false, error: null };

/**
 * Carga (perezosa) un catálogo y lo mapea a opciones de Combobox.
 * `value` = id de BD (ref_id) como string para construir el query param.
 */
function useCatalogo(
  enabled: boolean,
  fetcher: (signal: AbortSignal) => Promise<unknown>,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  toOption: (raw: any) => ComboboxOption | null
): CatalogoState {
  const [state, setState] = useState<CatalogoState>(EMPTY);
  const loadedRef = useRef(false);

  useEffect(() => {
    if (!enabled || loadedRef.current) return;
    const controller = new AbortController();
    loadedRef.current = true;
    setState({ options: [], isLoading: true, error: null });
    (async () => {
      try {
        const res = await fetcher(controller.signal);
        const options = toArray(res)
          .map(toOption)
          .filter((o): o is ComboboxOption => !!o && o.value !== '');
        setState({ options, isLoading: false, error: null });
      } catch (err) {
        if (axios.isCancel(err) || (err as { name?: string })?.name === 'CanceledError') return;
        loadedRef.current = false; // permite reintentar al reabrir
        setState({
          options: [],
          isLoading: false,
          error: err instanceof Error ? err.message : 'Error al cargar el catálogo',
        });
      }
    })();
    return () => controller.abort();
  }, [enabled, fetcher, toOption]);

  return state;
}

const fetchInstituciones = (signal: AbortSignal) => api.getGrupalcInstituciones(signal);
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const instToOption = (raw: any): ComboboxOption | null =>
  raw?.id != null ? { value: String(raw.id), label: String(raw.nombre ?? `Institución ${raw.id}`) } : null;

/** Catálogo de instituciones (GET /gruplac/instituciones). Se carga al activarse `enabled`. */
export function useInstitucionesCatalogo(enabled: boolean): CatalogoState {
  return useCatalogo(enabled, fetchInstituciones, instToOption);
}

const fetchGrupos = (_signal: AbortSignal) => api.getGrupalcGrupos();
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const grupoToOption = (raw: any): ComboboxOption | null =>
  raw?.id != null
    ? { value: String(raw.id), label: String(raw.nombre ?? raw.cod_minciencias ?? `Grupo ${raw.id}`) }
    : null;

/** Catálogo de grupos (GET /gruplac/grupos). Se carga al activarse `enabled`. */
export function useGruposCatalogo(enabled: boolean): CatalogoState {
  return useCatalogo(enabled, fetchGrupos, grupoToOption);
}
