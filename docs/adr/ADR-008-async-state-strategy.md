# ADR-008 — Estrategia de estado asíncrono (`useAsync`)

- **Estado:** Aceptado
- **Fecha:** 2026-06-18
- **Relacionado:** `src/hooks/useAsync.ts`, `src/hooks/useAsync.reducer.test.ts`, React Doctor `no-cascading-set-state` / `no-derived-state`

## Contexto

El patrón `{ data, loading, error }` con `setLoading/setError/setData` se repite en muchas páginas/hooks. React Doctor lo marca (`no-cascading-set-state`, `no-derived-state`). Se evaluó una abstracción reutilizable para no repetir el ciclo.

## Decisión

Existe **`useAsync`** como **primitiva de estado asíncrono**, modelada con `useReducer` (`idle → loading → success | error | notFound`), con:

- `clearDataOnStart` / `clearDataOnError` → soporta familias **Stale-While-Revalidate** (conserva data) y **Strict Refresh** (limpia).
- `isNotFound` (clasificador inyectable, agnóstico de fuente: REST/GraphQL/IndexedDB) → `status === 'notFound'` como única fuente de verdad (sin booleano redundante).
- Guarda anti-resultados-obsoletos (solo aplica el resultado de la última llamada).
- Cubierto por tests de reducer (matriz de flags).

**Alcance acotado: `useAsync` es imperativo, NO un framework de data-fetching.**

- Uso correcto: imperativo (onClick, retry, loadMore) y fetch reactivo **a nivel de componente con deps de estado** (p.ej. `AuthorCoveragePage`, `DataQualityDashboard`).
- **NO** se construye `watch`/`enabled`/auto-run/cache/invalidation → eso es la pendiente hacia un React Query casero.

## Evidencia (por qué NO expandir)

Se probó un wrapper reactivo (`useAsyncResource`) y migraciones de auto-fetch (`useRevistaByIssn`, `InvestigadorHistorialModal`). **React Doctor penaliza estructuralmente el auto-fetch genérico:** un `useEffect` que llama a una función externa (`execute`) con deps dinámicas dispara `no-pass-data-to-parent` / `no-event-handler` / `exhaustive-deps` (spread). Se revirtieron esas migraciones; el wrapper se eliminó.

## Consecuencias

- `useAsync` se mantiene como primitiva estable y testeada; consumido por componentes con deps de estado.
- Los hooks de query param-driven (`useRevistaByIssn`, etc.) **permanecen como están**; sus `no-derived-state`/`no-cascading` se documentan como FP de loading async.
- Si en el futuro se necesita cache/invalidation/refetch-on-focus → adoptar una librería de queries dedicada (decisión separada), no extender `useAsync`.
