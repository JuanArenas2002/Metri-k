import { categoriasOrdenadas } from '../constants/categorias';
import type {
  FiltrosCliente,
  GrafoNodo,
  GrafoResponse,
  SubtipoInstKey,
} from '../types/grafo';

export interface GrafoFiltrado extends GrafoResponse {
  counts: { instituciones: number; grupos: number; relaciones: number };
}

/** Normaliza el subtipo de institución a una de las tres claves conocidas. */
export function subtipoInstKey(subtipo: string | null): SubtipoInstKey {
  if (subtipo === 'empresa') return 'empresa';
  if (subtipo === 'institucion') return 'institucion';
  return 'sin_clasificar';
}

/** Clasificaciones de grupo presentes en el grafo, ordenadas por mérito (A1 primero). */
export function clasificacionesDisponibles(data: GrafoResponse | null): string[] {
  if (!data) return [];
  const cats = data.nodos.flatMap((n) =>
    n.tipo === 'grupo' && n.subtipo ? [n.subtipo as string] : [],
  );
  return categoriasOrdenadas(cats);
}

/**
 * Aplica los filtros de cliente sobre el grafo cargado.
 * - Predicados de nodo (tipo, subtipo, clasificación, búsqueda) combinan con AND.
 * - Las aristas se conservan sólo si ambos extremos sobreviven.
 * - `soloAvaladas` recorta a aristas avaladas y oculta nodos que queden aislados.
 */
export function filtrarGrafo(data: GrafoResponse | null, f: FiltrosCliente): GrafoFiltrado {
  if (!data) return { nodos: [], aristas: [], counts: { instituciones: 0, grupos: 0, relaciones: 0 } };

  const q = f.busqueda.trim().toLowerCase();

  const passNode = (n: GrafoNodo): boolean => {
    if (n.tipo === 'institucion') {
      if (!f.tiposNodo.institucion) return false;
      if (!f.subtiposInst[subtipoInstKey(n.subtipo)]) return false;
    } else {
      if (!f.tiposNodo.grupo) return false;
      if (f.clasifGrupo.length > 0 && !f.clasifGrupo.includes(n.subtipo ?? '')) return false;
    }
    if (q && !n.nombre.toLowerCase().includes(q)) return false;
    return true;
  };

  const keep = new Set(data.nodos.flatMap((n) => (passNode(n) ? [n.id] : [])));

  let aristas = data.aristas.filter((a) => keep.has(a.source) && keep.has(a.target));
  if (f.soloAvaladas) aristas = aristas.filter((a) => a.avalado);

  let nodos = data.nodos.filter((n) => keep.has(n.id));
  if (f.soloAvaladas) {
    const conectados = new Set<string>();
    for (const a of aristas) {
      conectados.add(a.source);
      conectados.add(a.target);
    }
    nodos = nodos.filter((n) => conectados.has(n.id));
  }

  let instituciones = 0;
  let grupos = 0;
  for (const n of nodos) {
    if (n.tipo === 'institucion') instituciones++;
    else grupos++;
  }

  return { nodos, aristas, counts: { instituciones, grupos, relaciones: aristas.length } };
}
