# React Doctor — Estado Week 1 (cierre)

- **Fecha de cierre:** 2026-06-18
- **Build:** ✓ · **TypeScript:** sin regresiones nuevas (errores restantes son pre-existentes, ajenos a este trabajo) · **Tests:** 30/30 ✓

## Métricas

| Hito | Issues | Notas |
|---|---|---|
| Inicio del proyecto | 364 | score 31 |
| Inicio Plan Maestro | 127 | score 39 |
| **Cierre Week 1** | **117** | score ~39-40 |

> El score se mueve poco a propósito: React Doctor puntúa por **diversidad de reglas activas**, no por nº de issues. Subir score requiere eliminar reglas enteras (giant-components) — fuera del alcance de Week 1.

## Hecho

### Gobernanza (FASE 0)
- CI versionado y pusheado: rama `chore/react-doctor-ci` (solo `.github/workflows/react-doctor.yml`).
- `doctor.config.json` — 4 reglas FP sistemáticas en `off`: `postmessage-origin-risk`, `public-env-secret-name`, `rendering-hydration-mismatch-time`, `no-fetch-in-effect`.
- `.react-doctor/false-positives.md` — evidencia técnica de cada FP (whole-rule y por-ocurrencia).
- `.react-doctor/backlog.md` — issues reales diferidos.

### Seguridad (FASE 1)
- `axios` 1.16.1 → **1.18.0** (CVE del floor del rango resuelto).
- `jspdf` + `html2canvas` **removidas** (dependencias huérfanas tras eliminar export-PDF muerto). Mejor que un major-bump.
- `vite.config.ts` — limpiado el `manualChunks.pdf` colgante.

### Accesibilidad (FASE 2)
- `no-tiny-text` → texto de chart 11px → 12px (`AuthorCoveragePage`).
- Las 3 reglas de teclado evaluadas → FP (equivalente Escape/activedescendant ya existe) o requieren decisión de UX (dropzone). Documentadas, no modificadas.

### Rendimiento (FASE 3)
- `ProductsList` — `allItems` estabilizado con const → `exhaustive-deps` (`:516`/`:538`) resueltos.
- Bundle audit: `recharts` (383 kB) y `echarts` (1 MB) ya en chunks propios vía `manualChunks` → sin acción.

## Diferidos (decisión registrada)

| Ítem | Razón | Destino |
|---|---|---|
| `vitest` 2 → 4 | dev-only, major breaking; riesgo supply-chain bajo | P2, rama futura `chore/upgrade-vitest` |
| `VITE_API_KEY` | toda `VITE_*` es pública; requiere confirmación del dueño de la API | Pendiente validación funcional |
| Dropzone `EtlPageTemplate` | clicable con interactivos anidados; fix correcto cambia UX | Decisión de UX del dueño |
| Giant-components (×11) | refactor incremental por responsabilidad | **Iniciativa separada: Frontend Refactor Sprint** |

## ADRs creados
- `docs/adr/ADR-007-child-parent-data-flow.md`
- `docs/adr/ADR-008-async-state-strategy.md`

## Próxima iniciativa
**Frontend Refactor Sprint** (giant-components) — objetivos, alcance y métricas independientes. Rama dedicada, NO abierta aún.
