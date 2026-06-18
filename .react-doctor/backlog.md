# React Doctor — Backlog (issues reales, no FP)

## P2 — Deuda técnica planificada

### `vitest` — `low-supply-chain-score` (dev-only)
- **Estado:** instalado `vitest@2.1.9`; el advisory de Socket aplica a la línea 2.x. Fix requiere **major 2 → 4** (breaking: cambios de config/API de test).
- **Riesgo real:** **bajo.** Es dependencia de **desarrollo** → no se incluye en el bundle de producción ni se expone a usuarios. La superficie de ataque supply-chain de una dev-dep es limitada.
- **Decisión:** NO actualizar en esta fase. No invertir tiempo en un major upgrade dev-only ahora.
- **Tarea futura:** evaluar `vitest@4` en una rama dedicada (`chore/upgrade-vitest`) con revisión de `vite.config.ts#test`, `globals`, y migración de API. Validar `pnpm test` (30 tests).

## Pendiente de validación funcional

### `VITE_API_KEY` (env.d.ts:5)
- **Hecho:** **toda variable `VITE_*` se embebe en el bundle cliente y es pública** (Vite la inyecta en build; cualquiera puede leerla del JS servido).
- **No asumir vulnerabilidad.** Puede ser una clave **publicable** (p.ej. key de solo-lectura / pública por diseño) → sin acción.
- **Requiere confirmación del propietario de la API:** ¿es secreto real?
  - Si **publicable** → no acción.
  - Si **secreto real** → migrar a **proxy backend** / variable de entorno de servidor y eliminar del bundle cliente.
- *(react-doctor NO marcó esta var; el hallazgo es de la auditoría. La que marcó — `VITE_REFRESH_TOKEN_ENDPOINT` — es una URL, FP.)*

## P1 / próximas (ver roadmap)
- A11y teclado: `click-events-have-key-events`, `interactive-supports-focus`, `no-static-element-interactions`.
- `exhaustive-deps` reales: `ProductsList` (`allItems` recreado por render → estabilizar).
- `no-giant-component` → rama dedicada de refactorización (incremental, por responsabilidad).
