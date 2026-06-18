import { useCallback, useRef, useState } from 'react';

/**
 * useCachedSearch
 * ----------------------------------------------------------------------------
 * Cachea el resultado de una búsqueda cara (fuzzy matching, agregaciones) en
 * `sessionStorage`, indexado por una clave derivada de los filtros. Pensado
 * para las páginas de Calidad de Datos (duplicados, conflictos, huérfanos),
 * donde re-buscar al volver a la vista es lento e innecesario.
 *
 * Por qué sessionStorage y no localStorage:
 *   los resultados envejecen (un par fusionado ya no existe). sessionStorage
 *   muere con la pestaña → nunca sirve datos rancios entre sesiones.
 *
 * Consistencia:
 *   - `patch` actualiza memoria Y reescribe la entrada cacheada (tras mutar un
 *     resultado localmente, p.ej. quitar un par recién fusionado).
 *   - `invalidate` borra una clave (o todo el namespace) tras una mutación que
 *     pudo afectar pares fuera del filtro actual (auto-fusión masiva).
 */

interface CacheEnvelope<T> {
  /** Versión de esquema: si cambia el shape de T, sube `version` para descartar cachés viejos. */
  v: number;
  /** Epoch ms en que se guardó (para TTL opcional). */
  ts: number;
  data: T;
}

interface UseCachedSearchOptions {
  /** Prefijo de las claves en sessionStorage, p.ej. 'dq:dup'. */
  namespace: string;
  /** Sube este número para invalidar todos los cachés del namespace al cambiar el shape. */
  version?: number;
  /** Expiración opcional en ms. Sin valor → solo expira al cerrar la pestaña. */
  ttlMs?: number;
}

interface RunOptions {
  /** Ignora el caché y ejecuta el fetcher (lo que hace el botón "Buscar"). */
  force?: boolean;
  /** Solo hidrata desde caché; si no hay entrada, no busca (hidratación al montar). */
  cacheOnly?: boolean;
}

export interface UseCachedSearch<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
  /** Busca con caché: sirve la entrada si existe, si no ejecuta el fetcher y la guarda. */
  run: (key: string, fetcher: () => Promise<T>, opts?: RunOptions) => Promise<void>;
  /** Muta el resultado en memoria y reescribe (o borra, si devuelve null) la entrada cacheada. */
  patch: (key: string, updater: (prev: T | null) => T | null) => void;
  /** Borra una clave; sin argumento borra todo el namespace. */
  invalidate: (key?: string) => void;
  /** Limpia el estado en memoria (no toca sessionStorage). */
  reset: () => void;
}

export function useCachedSearch<T>({
  namespace,
  version = 1,
  ttlMs,
}: UseCachedSearchOptions): UseCachedSearch<T> {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const storageKey = useCallback((key: string) => `${namespace}:${key}`, [namespace]);

  const readCache = useCallback(
    (key: string): T | null => {
      try {
        const raw = sessionStorage.getItem(storageKey(key));
        if (!raw) return null;
        const env = JSON.parse(raw) as CacheEnvelope<T>;
        if (env.v !== version) return null;
        if (ttlMs && Date.now() - env.ts > ttlMs) return null;
        return env.data;
      } catch {
        return null; // JSON corrupto / acceso denegado: tratar como miss
      }
    },
    [storageKey, version, ttlMs],
  );

  const writeCache = useCallback(
    (key: string, value: T) => {
      try {
        const env: CacheEnvelope<T> = { v: version, ts: Date.now(), data: value };
        sessionStorage.setItem(storageKey(key), JSON.stringify(env));
      } catch {
        // Quota excedida o modo privado: degradar en silencio; el estado en memoria sigue válido.
      }
    },
    [storageKey, version],
  );

  const run = useCallback(
    async (key: string, fetcher: () => Promise<T>, opts?: RunOptions) => {
      abortRef.current?.abort();

      if (!opts?.force) {
        const cached = readCache(key);
        if (cached !== null) {
          setData(cached);
          setError(null);
          setLoading(false);
          return;
        }
        if (opts?.cacheOnly) return; // miss + solo-caché → no se dispara la búsqueda cara
      }

      const controller = new AbortController();
      abortRef.current = controller;
      setLoading(true);
      setError(null);
      try {
        const result = await fetcher();
        if (controller.signal.aborted) return; // descarta resultado de una búsqueda superada
        setData(result);
        writeCache(key, result);
      } catch (err) {
        if (controller.signal.aborted) return;
        if ((err as { name?: string })?.name === 'CanceledError') return;
        setError(err instanceof Error ? err.message : 'Error en la búsqueda');
        setData(null);
      } finally {
        if (abortRef.current === controller) setLoading(false);
      }
    },
    [readCache, writeCache],
  );

  const patch = useCallback(
    (key: string, updater: (prev: T | null) => T | null) => {
      setData((prev) => {
        const next = updater(prev);
        if (next !== null) {
          writeCache(key, next);
        } else {
          try {
            sessionStorage.removeItem(storageKey(key));
          } catch {
            /* noop */
          }
        }
        return next;
      });
    },
    [writeCache, storageKey],
  );

  const invalidate = useCallback(
    (key?: string) => {
      try {
        if (key) {
          sessionStorage.removeItem(storageKey(key));
          return;
        }
        const prefix = `${namespace}:`;
        for (let i = sessionStorage.length - 1; i >= 0; i--) {
          const k = sessionStorage.key(i);
          if (k && k.startsWith(prefix)) sessionStorage.removeItem(k);
        }
      } catch {
        /* noop */
      }
    },
    [storageKey, namespace],
  );

  const reset = useCallback(() => {
    abortRef.current?.abort();
    setData(null);
    setError(null);
    setLoading(false);
  }, []);

  return { data, loading, error, run, patch, invalidate, reset };
}

