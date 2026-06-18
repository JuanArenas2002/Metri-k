import { describe, it, expect } from 'vitest';
import { buildCentroCategoriaData } from './centroCategoriaData';
import { CATEGORIA_COLOR } from '../constants/categorias';
import type { CentroGrupo } from '../types';

const g = (clasificacion: string | null): CentroGrupo => ({
  id: 0,
  nro_gruplac: '',
  cod_minciencias: null,
  nombre: '',
  clasificacion,
});

describe('buildCentroCategoriaData', () => {
  it('array vacío → []', () => {
    expect(buildCentroCategoriaData([])).toEqual([]);
  });

  it('categoría única con su conteo y color', () => {
    expect(buildCentroCategoriaData([g('A1'), g('A1')])).toEqual([
      { categoria: 'A1', count: 2, color: CATEGORIA_COLOR['A1'] },
    ]);
  });

  it('respeta el orden de dominio (A1, A, B…) sin importar el orden de entrada', () => {
    const r = buildCentroCategoriaData([g('B'), g('A1'), g('A'), g('B')]);
    expect(r.map((d) => d.categoria)).toEqual(['A1', 'A', 'B']);
    expect(r.find((d) => d.categoria === 'B')?.count).toBe(2);
  });

  it('categorías desconocidas van después de las conocidas, ordenadas alfabéticamente', () => {
    const r = buildCentroCategoriaData([g('Zeta'), g('A1'), g('Alfa')]);
    expect(r.map((d) => d.categoria)).toEqual(['A1', 'Alfa', 'Zeta']);
  });

  it('desconocida usa color fallback', () => {
    const r = buildCentroCategoriaData([g('Desconocida')]);
    expect(r[0].color).toBe('var(--metrik-slate-400)');
  });

  it('null → "Sin clasificar" y siempre queda al final', () => {
    const r = buildCentroCategoriaData([g(null), g('A1')]);
    expect(r.map((d) => d.categoria)).toEqual(['A1', 'Sin clasificar']);
  });

  it('salida determinista para la misma entrada', () => {
    const input = [g('B'), g(null), g('A1')];
    expect(buildCentroCategoriaData(input)).toEqual(buildCentroCategoriaData(input));
  });
});
