/**
 * Tipos del grafo de relaciones institución–grupo.
 * Respuesta de GET /gruplac/grafo.
 */

export type GrafoTipoNodo = 'institucion' | 'grupo';

/** Subtipo de institución. Las instituciones usan este conjunto cerrado. */
export type GrafoSubtipoInstitucion = 'empresa' | 'institucion' | 'sin_clasificar';

/** Tipo de vínculo de la institución con el grupo. */
export type GrafoTipoArista = 'principal' | 'aliada';

export interface GrafoNodo {
  /** id único del nodo, con prefijo `inst-` o `grupo-`. */
  id: string;
  /** id real en BD. */
  ref_id: number;
  tipo: GrafoTipoNodo;
  /** institución: empresa|institucion|sin_clasificar — grupo: clasificación (A1, A, B...). */
  subtipo: string;
  nombre: string;
  /** sólo presente en grupos. */
  cod_minciencias: string | null;
}

export interface GrafoArista {
  /** id de nodo institución. */
  source: string;
  /** id de nodo grupo. */
  target: string;
  /** la institución avala formalmente ese grupo. */
  avalado: boolean;
  tipos: GrafoTipoArista[];
}

export interface GrafoResponse {
  nodos: GrafoNodo[];
  aristas: GrafoArista[];
}

/** Modo de foco del grafo (refetchea con distinto query param). */
export type GrafoFocusMode = 'todo' | 'institucion' | 'grupo';

/** Item del catálogo de instituciones (GET /gruplac/instituciones). */
export interface InstitucionCatalogoItem {
  id: number;
  nombre: string;
  empresa?: boolean;
  institucion?: boolean;
  canonical_id?: number | null;
}

/** Item del catálogo de grupos (GET /gruplac/grupos). */
export interface GrupoCatalogoItem {
  id: number;
  nro_gruplac?: string;
  cod_minciencias?: string | null;
  nombre: string;
  clasificacion?: string | null;
  ciudad?: string | null;
  lider?: string | null;
}

/** Subtipo de institución normalizado a las tres categorías conocidas. */
export type SubtipoInstKey = 'empresa' | 'institucion' | 'sin_clasificar';

/** Filtros aplicados en cliente sobre el grafo ya cargado (combinan con AND). */
export interface FiltrosCliente {
  tiposNodo: { institucion: boolean; grupo: boolean };
  subtiposInst: Record<SubtipoInstKey, boolean>;
  /** Clasificaciones de grupo seleccionadas. Vacío = todas. */
  clasifGrupo: string[];
  /** Mostrar sólo aristas avaladas (oculta nodos que queden aislados). */
  soloAvaladas: boolean;
  /** Filtra nodos cuyo nombre contiene el texto (case-insensitive). */
  busqueda: string;
}

export const FILTROS_INICIALES: FiltrosCliente = {
  tiposNodo: { institucion: true, grupo: true },
  subtiposInst: { empresa: true, institucion: true, sin_clasificar: true },
  clasifGrupo: [],
  soloAvaladas: false,
  busqueda: '',
};
