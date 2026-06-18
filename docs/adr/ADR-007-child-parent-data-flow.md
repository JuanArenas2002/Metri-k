# ADR-007 — Flujo de datos hijo → padre (`onTitleResolved`)

- **Estado:** Aceptado (fix diferido)
- **Fecha:** 2026-06-18
- **Relacionado:** React Doctor `no-pass-data-to-parent`, `no-event-handler`, `exhaustive-deps` en `RevistaDetail.tsx`

## Contexto

`RevistaDetail` recibe el prop `onTitleResolved` y lo invoca dentro de un efecto cuando el título de la revista se resuelve tras el fetch (`useRevistaByIssn`):

```tsx
useEffect(() => {
  if (data?.titulo) onTitleResolved?.(data.titulo);
}, [data?.titulo]);
```

React Doctor lo marca con tres reglas (`no-pass-data-to-parent`, `no-event-handler`, `exhaustive-deps`). Es el patrón "el hijo fetchea un dato y lo notifica hacia arriba al padre".

El padre (`RevistaAdvancedFilter`, ~693 líneas) usa el título para su cabecera. Hoy NO puede conocer el título sin que `RevistaDetail` se lo informe, porque el dato sólo existe tras el fetch que vive en el hijo.

## Decisión

**No corregir ahora.** Documentar y diferir.

- Añadir `onTitleResolved` a las deps arriesga un loop si el padre no memoiza el callback.
- La corrección correcta exige **subir el fetch (`useRevistaByIssn`) al padre** y pasar `data` hacia abajo (flujo top-down), lo que implica tocar un componente gigante (`RevistaAdvancedFilter`) ya marcado como deuda de mantenibilidad.

## Estrategia futura

Cuando se refactorice `RevistaAdvancedFilter` (iniciativa *Frontend Refactor Sprint*):

1. Levantar `useRevistaByIssn` al padre (o a un contenedor común).
2. Pasar `data`/`titulo` como props a `RevistaDetail` (presentacional).
3. El título queda disponible top-down → desaparece `onTitleResolved` y las 3 reglas.

## Consecuencias

- **Mientras tanto:** las 3 ocurrencias quedan documentadas en `.react-doctor/false-positives.md` como intencionales.
- No se añade riesgo de loop ni se toca el componente gigante fuera de su iniciativa dedicada.
