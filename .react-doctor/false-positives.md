# React Doctor — Falsos Positivos Documentados (Metri-K)

Evidencia técnica de cada exclusión. Verificado leyendo el código real.

## Reglas silenciadas a nivel-regla (`doctor.config.json` → `off`)

Sistemáticas para este stack (Vite SPA, SSE, sin query lib). Cero casos reales.

| Regla | Por qué es FP | Evidencia |
|---|---|---|
| `postmessage-origin-risk` | Dispara sobre `EventSource.onmessage` (SSE, mismo origen por la URL de conexión), no sobre `window.postMessage`. SSE no requiere check de origin. | `EtlPageTemplate.tsx:78` `new EventSource(...)`, `:80` `es.onmessage` |
| `public-env-secret-name` | Marca `VITE_REFRESH_TOKEN_ENDPOINT` — es una **URL de endpoint**, no un token. Las URLs públicas son válidas en el bundle. | `env.d.ts:9` (es endpoint, no secreto) |
| `rendering-hydration-mismatch-time` | App es **Vite SPA sin SSR** → no existe hydration. `Date.now()`/`new Date()` en render es válido sin servidor. | `vite build`, no Next/SSR |
| `no-fetch-in-effect` | El stack **no usa React Query/SWR** (decisión de arquitectura). Fetch-en-effect con `AbortController` es el patrón intencional. | `useGrafoCatalogos.ts:39` (AbortController + loadedRef guard) |

## Falsos positivos por-ocurrencia (regla SIGUE activa para código nuevo)

NO silenciados a nivel-regla — `async-await-in-loop` y `exhaustive-deps` atrapan bugs reales. Estas ocurrencias concretas son intencionales:

### `async-await-in-loop`
- `useRevistaSearch.ts:44` — **retry con backoff** (`for attempt` + delay). Secuencial obligatorio.
- `FieldConflictsPage.tsx:229` — **ya paralelo acotado** (`Promise.allSettled` + `CONCURRENCY=5`). Backpressure intencional.
- `FieldConflictsPage.tsx:222` — **paginación con abort + progreso incremental**. Paralelizar = abusar la API.

### `exhaustive-deps`
- `AuthorMetricsSection.tsx:283/337/397` — `themeVersion` (de `useThemeVersion` = `MutationObserver`) fuerza recálculo de charts al cambiar tema. Quitarlo rompe el re-render por tema.
- `useGrafoRelaciones.ts:48`, `EtlPageTemplate.tsx:72` — leer `ref.current` en cleanup es correcto: abortar/cerrar el recurso **actual** al desmontar.
- `RevistaDetail.tsx:547` — `onTitleResolved` excluido a propósito (callback prop; añadirlo arriesga loop). Ver deuda arquitectónica (`onTitleResolved`).

### A11y teclado — equivalente ya existe (regla activa, ocurrencia FP)
- `click-events-have-key-events` + `interactive-supports-focus` `Sidebar.tsx:492` — backdrop móvil (`onClick={onClose}`). Cierre por teclado YA existe: handler `Escape` en el focus-trap + botón "Cerrar" visible en el header. El backdrop es mejora de mouse. Hacerlo focusable arriesga el focus-trap.
- `click-events-have-key-events` `ComparisonModal.tsx:139` — backdrop del modal. `Escape` cierra (handler existe). Componente de animación enter/exit (diferido).
- `interactive-supports-focus` `RevistaAdvancedFilter.tsx:729` — `role="option"` del combobox editorial. Patrón `aria-activedescendant` (navegación por flechas vía `editorialHl`); las opciones NO son tab-focusables por diseño. Correcto.

### Requiere rediseño (NO fix simple)
- `click-events-have-key-events` + `no-static-element-interactions` `EtlPageTemplate.tsx:219` — dropzone. Es región clicable con **interactivos anidados** (`<input file>` + botón "Cambiar"), así que no puede ser `<button>` ni `role="button"` limpio. Fix correcto = convertir el CTA "haz clic para seleccionar" en `<button>` real y dejar el div como drop-target (cambia ligeramente el target de click). **Decisión de UX pendiente del dueño.**

### Otros (no silenciados, documentados)
- `no-mutable-in-deps` `App.tsx:29` — `location` viene de `useLocation()` (binding reactivo), no del global `window.location`.
- `no-adjust-state-on-prop-change` `ComparisonModal.tsx:94-106` — ciclo de animación enter/exit (RAF + timeout). Comportamiento requerido.
- `no-cascading-set-state` / `no-chain-state-updates` — ciclos de fetch async (setLoading/setError/setData), no cascadas reales.

## Pendientes reales (NO son FP — backlog)
- `low-supply-chain-score` (axios/jspdf/vitest) — seguridad real, upgrade pendiente.
- `click-events-have-key-events`, `interactive-supports-focus`, `no-tiny-text` — a11y real.
- `exhaustive-deps` perf reales (`ProductsList allItems`) — estabilizar.
- `no-giant-component` — deuda de mantenibilidad, refactor incremental.
