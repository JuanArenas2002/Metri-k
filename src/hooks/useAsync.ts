import { useCallback, useReducer, useRef } from 'react';

/**
 * useAsync — abstracción reutilizable para operaciones asíncronas.
 *
 * Modela el ciclo idle → loading → success | error | notFound mediante
 * `useReducer`, eliminando el patrón repetido de `setLoading/setError/setData`.
 * Incluye una guarda contra resultados obsoletos (solo se aplica el resultado de
 * la última llamada a `execute`), sustituyendo los flags `cancelled` manuales sin
 * cambiar el comportamiento observable.
 *
 * Soporta dos familias de pantallas:
 *  - **Stale-While-Revalidate** (default): `loading`/`error` conservan `data`.
 *  - **Strict Refresh** (`clearDataOnStart`/`clearDataOnError`): limpian `data`.
 *
 * `status` es la única fuente de verdad del estado (no se expone `notFound`
 * booleano redundante): el consumidor hace `if (status === 'notFound') …`.
 *
 * No aborta la petición de red en vuelo (solo ignora su resultado si fue
 * superada): el efecto en UI es idéntico al patrón `let cancelled = false`.
 */

export type AsyncStatus = 'idle' | 'loading' | 'success' | 'error' | 'notFound';

export interface AsyncState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
  status: AsyncStatus;
}

export type AsyncAction<T> =
  | { type: 'reset'; initialData: T | null }
  | { type: 'start'; clearData: boolean; initialData: T | null }
  | { type: 'success'; data: T }
  | { type: 'error'; clearData: boolean; initialData: T | null; error: string }
  | { type: 'notFound'; initialData: T | null };

/** Estado inicial. Exportado para tests; usado por el hook. */
export function makeInitialState<T>(initialData: T | null, initialLoading: boolean): AsyncState<T> {
  return {
    data: initialData,
    loading: initialLoading,
    error: null,
    status: initialLoading ? 'loading' : 'idle',
  };
}

/** Reducer puro de la máquina de estados async. Exportado para tests; usado por el hook. */
export function asyncReducer<T>(state: AsyncState<T>, action: AsyncAction<T>): AsyncState<T> {
  switch (action.type) {
    case 'reset':
      return { data: action.initialData, loading: false, error: null, status: 'idle' };
    case 'start':
      return {
        ...state,
        data: action.clearData ? action.initialData : state.data,
        loading: true,
        error: null,
        status: 'loading',
      };
    case 'success':
      return { data: action.data, loading: false, error: null, status: 'success' };
    case 'error':
      return {
        ...state,
        data: action.clearData ? action.initialData : state.data,
        loading: false,
        error: action.error,
        status: 'error',
      };
    case 'notFound':
      // "No encontrado" ⇒ no hay dato: se restablece a initialData.
      return { data: action.initialData, loading: false, error: null, status: 'notFound' };
    default:
      return state;
  }
}

const defaultErrorMessage = (e: unknown): string =>
  e instanceof Error ? e.message : 'Error inesperado';

export interface UseAsyncOptions<T> {
  /** Valor inicial de `data` (default: `null`). */
  initialData?: T | null;
  /** Arranca en estado de carga (p.ej. fetch en montaje). Default: `false`. */
  initialLoading?: boolean;
  /** Mapeo `error` → mensaje. Default: `Error.message`. */
  getErrorMessage?: (error: unknown) => string;
  /** Restablece `data` a `initialData` al iniciar cada `execute`. Default: `false` (conserva). */
  clearDataOnStart?: boolean;
  /** Restablece `data` a `initialData` cuando `execute` falla. Default: `false` (conserva). */
  clearDataOnError?: boolean;
  /**
   * Clasificador inyectable: si devuelve `true` para el error capturado, el
   * estado pasa a `status: 'notFound'` (en vez de `'error'`). Mantiene el hook
   * agnóstico de la fuente (REST/GraphQL/IndexedDB/Firebase/…).
   */
  isNotFound?: (error: unknown) => boolean;
}

export interface UseAsyncResult<T, Args extends unknown[]> {
  data: T | null;
  loading: boolean;
  error: string | null;
  status: AsyncStatus;
  /** Ejecuta la operación; devuelve el resultado (o `undefined` si falla). */
  execute: (...args: Args) => Promise<T | undefined>;
  /** Vuelve al estado inicial (idle) e invalida llamadas en vuelo. */
  reset: () => void;
}

export function useAsync<T, Args extends unknown[] = []>(
  fn: (...args: Args) => Promise<T>,
  options: UseAsyncOptions<T> = {},
): UseAsyncResult<T, Args> {
  const {
    initialData = null,
    initialLoading = false,
    getErrorMessage = defaultErrorMessage,
    clearDataOnStart = false,
    clearDataOnError = false,
    isNotFound,
  } = options;

  const [state, dispatch] = useReducer(
    asyncReducer<T>,
    undefined,
    (): AsyncState<T> => makeInitialState(initialData, initialLoading),
  );

  // `fn` y la configuración viven en refs → `execute` es estable y siempre usa
  // la última versión (evita re-suscripciones y warnings de exhaustive-deps).
  const fnRef = useRef(fn);
  fnRef.current = fn;
  const cfgRef = useRef({ getErrorMessage, clearDataOnStart, clearDataOnError, isNotFound, initialData });
  cfgRef.current = { getErrorMessage, clearDataOnStart, clearDataOnError, isNotFound, initialData };

  // Solo el resultado de la última llamada se aplica al estado.
  const callIdRef = useRef(0);

  const execute = useCallback(async (...args: Args): Promise<T | undefined> => {
    const callId = ++callIdRef.current;
    const cfg = cfgRef.current;
    dispatch({ type: 'start', clearData: cfg.clearDataOnStart, initialData: cfg.initialData });
    try {
      const result = await fnRef.current(...args);
      if (callId === callIdRef.current) dispatch({ type: 'success', data: result });
      return result;
    } catch (e) {
      if (callId === callIdRef.current) {
        if (cfg.isNotFound?.(e)) {
          dispatch({ type: 'notFound', initialData: cfg.initialData });
        } else {
          dispatch({
            type: 'error',
            clearData: cfg.clearDataOnError,
            initialData: cfg.initialData,
            error: cfg.getErrorMessage(e),
          });
        }
      }
      return undefined;
    }
  }, []);

  const reset = useCallback(() => {
    callIdRef.current++; // invalida cualquier llamada en vuelo
    dispatch({ type: 'reset', initialData: cfgRef.current.initialData });
  }, []);

  return {
    data: state.data,
    loading: state.loading,
    error: state.error,
    status: state.status,
    execute,
    reset,
  };
}
