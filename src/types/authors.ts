/**
 * Tipos de la "Identidad Unificada de Autores".
 *
 * Concepto clave: `primary_author_id`.
 *  - `null`  → el autor es el perfil PRINCIPAL / canónico de la persona.
 *  - número  → el autor es un perfil SECUNDARIO que pertenece al principal indicado.
 *
 * Las consultas se consolidan a nivel de PERSONA: identidad = perfil principal,
 * publicaciones deduplicadas, IDs externos agregados del grupo.
 */

/** Mapa de IDs externos agregados por fuente. p. ej. { scopus: ["111","222"], openalex: ["A1"] } */
export type ExternalIdsMap = Record<string, string[]>;

/** Estado de verificación de un perfil de autor. */
export type VerificationStatus = 'verified' | 'pending' | 'unverified' | string;

/** Forma base de un autor tal como la devuelve el backend (AuthorRead). */
export interface AuthorRead {
  id: number;
  name: string;
  orcid?: string | null;
  cedula?: string | null;
  scopus_id?: string | null;
  openalex_id?: string | null;
  wos_id?: string | null;
  cvlac_id?: string | null;
  google_scholar_id?: string | null;
  /** Si != null, este autor es un perfil secundario del id indicado. */
  primary_author_id?: number | null;
  is_institutional?: boolean;
  verification_status?: VerificationStatus;
  external_ids?: ExternalIdsMap;
  /** TODOS los ids del autor por fuente. Los campos sueltos solo traen el principal. */
  external_ids_all?: ExternalIdsMap;
  member_ids?: number[];
}

/**
 * Un perfil dentro de un grupo de identidad (backend: `AuthorGroupMember`).
 * Forma reducida: NO trae las columnas sueltas de `AuthorRead` (scopus_id,
 * openalex_id…), solo el mapa `external_ids`.
 */
export interface AuthorGroupMember {
  id: number;
  name: string;
  orcid?: string | null;
  /**
   * IDs externos de ESTE perfil: un valor por fuente, `{ scopus: "111" }`.
   * OJO: no es `ExternalIdsMap`; solo el agregado del grupo usa arrays.
   */
  external_ids?: Record<string, string>;
  is_institutional?: boolean;
  verification_status?: VerificationStatus;
}

/** Respuesta de GET /authors/id/{id}/group — consolidada a nivel de persona. */
export interface AuthorGroup {
  primary: AuthorGroupMember;
  linked: AuthorGroupMember[];
  /** IDs externos AGREGADOS de todo el grupo. Valores en array. */
  external_ids: ExternalIdsMap;
  orcids: string[];
  total_publications: number;
  /** principal + secundarios. */
  member_ids: number[];
}

/** Respuesta de POST /authors/link */
export interface LinkAuthorsResult {
  primary_author_id: number;
  primary_author_name: string;
  linked_count: number;
  external_ids: ExternalIdsMap;
  message: string;
}

/** Respuesta de POST /authors/unlink */
export interface UnlinkAuthorsResult {
  unlinked_count: number;
  author_ids: number[];
  message: string;
}

/** Un producto dentro del inventario consolidado del autor. */
export interface InventoryProduct {
  id: number;
  title: string;
  doi?: string | null;
  publication_year?: number | null;
  publication_type?: string | null;
  source_journal?: string | null;
  citation_count?: number | null;
  is_open_access?: boolean;
  sources?: string[];
  source_links?: Record<string, string>;
  /** Qué perfil(es) del grupo aportan esta pub (vacío si include_linked=false). */
  via_author_ids?: number[];
}

// El inventario (`AuthorInventoryResponse` + `InventorySummaryData`) vive en
// `types/index.ts`: es el que describe de verdad la respuesta del backend
// (by_type/by_source/by_year son LISTAS de {clave, count}, no mapas).

/** Una publicación devuelta por GET /authors/id/{id}/publications */
export interface AuthorPublication {
  id: number;
  title: string;
  doi?: string | null;
  publication_year?: number | null;
  publication_type?: string | null;
  source_journal?: string | null;
  citation_count?: number | null;
  is_open_access?: boolean;
  sources?: string[];
  source_links?: Record<string, string>;
  via_author_ids?: number[];
}

/** Un coautor consolidado (siempre su perfil principal). */
export interface Coauthor {
  id: number;
  name: string;
  is_institutional?: boolean;
  shared_pubs: number;
  external_ids?: ExternalIdsMap;
}

/** Autor mínimo dentro de una publicación compartida. */
export interface SharedAuthorRef {
  id: number;
  name: string;
  is_institutional?: boolean;
  external_ids?: ExternalIdsMap;
}

/** Una publicación compartida entre varias personas. */
export interface SharedPublication {
  id: number;
  title: string;
  doi?: string | null;
  publication_year?: number | null;
  publication_type?: string | null;
  source_journal?: string | null;
  citation_count?: number | null;
  is_open_access?: boolean;
  other_coauthors_count?: number;
  shared_authors: SharedAuthorRef[];
}

/** Respuesta de GET /authors/shared-publications */
export interface SharedPublicationsResponse {
  authors: AuthorRead[];
  authors_not_found: number[];
  match_type: 'all' | 'any';
  total_shared_publications: number;
  total_pages: number;
  page: number;
  page_size: number;
  shared_publications: SharedPublication[];
}

/** Respuesta de GET /authors/{id}/source-publications */
export interface SourcePublicationsResponse {
  author: AuthorRead & { external_ids?: ExternalIdsMap; member_ids?: number[] };
  total_publications: number;
  sources_summary: Record<string, number>;
  publications: AuthorPublication[];
}

/** Respuesta de GET /authors/ids-coverage */
export interface IdsCoverage {
  total: number;
  institutional: number;
  with_orcid: number;
  with_openalex: number;
  with_scopus: number;
  with_wos: number;
  with_cvlac: number;
  with_google_scholar: number;
  with_cedula: number;
}

/** Un grupo de posibles duplicados (GET /authors/duplicates). */
export interface DuplicateGroup {
  group_key?: string;
  size?: number;
  authors: AuthorRead[];
}

/** Un candidato similar (GET /authors/id/{id}/similar). */
export interface SimilarAuthor extends AuthorRead {
  similarity?: number;
  score?: number;
  pub_count?: number;
}

/** Autor implicado en un conflicto de id externo. */
export interface ExternalIdConflictAuthor {
  id: number;
  name: string;
  orcid: string | null;
  is_institutional: boolean;
  primary_author_id: number | null;
  pubs: number;
}

/** Un id externo compartido por personas distintas (GET /authors/external-id-conflicts). */
export interface ExternalIdConflict {
  source: string;
  external_id: string;
  authors: ExternalIdConflictAuthor[];
  suggested_keep_author_id: number;
}

/** Grupo de investigación (catálogo y pertenencia declarada). */
export interface GrupoRead {
  cod_grupo_gr: string;
  nme_grupo_gr: string | null;
}

/**
 * Sugerencia de grupo desde GrupLAC (GET .../grupos-gruplac): el autor comparte
 * identificador con algún integrante. El código a guardar es `cod_minciencias`,
 * y si es null se usa `nro_gruplac`.
 */
export interface GrupoGruplac {
  id: number | null;
  nro_gruplac: string;
  cod_minciencias: string | null;
  nombre: string;
  clasificacion: string | null;
  ciudad: string | null;
  lider: string | null;
  interinstitucional: boolean | null;
  /** Fuentes que produjeron el match: orcid, scopus, cvlac… */
  matched_by: string[];
  /** Vinculación vigente. Solo llega `false` si se pidió `incluir_inactivos`. */
  activo: boolean | null;
}

/** Grupo derivado de las publicaciones del autor (GET .../grupos-minciencias). */
export interface GrupoMinciencias extends GrupoRead {
  n_pubs: number;
}

/** Respuesta de GET /authors/id/{id}/grupos-minciencias. */
export interface AuthorGruposResponse {
  author_id: number;
  total_grupos: number;
  grupos: GrupoMinciencias[];
}

/** Categoría obtenida en una convocatoria, con cuántas publicaciones la tienen. */
export interface CategoriaProduccion {
  /** p. ej. "Artículos de investigación Con Calidad A1". */
  categoria: string;
  n_pubs: number;
}

/**
 * Respuesta de GET /authors/id/{id}/produccion-tipologia.
 *
 * Los contadores son de publicación DISTINTA. La suma de `tipologias` puede
 * exceder `total`: dos grupos pueden haber avalado la misma publicación bajo
 * clases distintas.
 */
export interface AuthorProduccionTipologia {
  author_id: number;
  total: number;
  /** Publicaciones cuya clase no mapea a ninguna de las cuatro tipologías. */
  sin_clasificar: number;
  anio_min: number | null;
  anio_max: number | null;
  tipologias: {
    /** Generación de nuevo conocimiento. */
    gnc: number;
    /** Desarrollo tecnológico e innovación. */
    dti: number;
    /** Apropiación social del conocimiento y divulgación. */
    asc: number;
    /** Formación de recurso humano. */
    frh: number;
    /** Proyectos: aún no se importan, siempre 0. */
    projects: number;
  };
  categorias: CategoriaProduccion[];
}

/** Un tipo de producto declarado en GrupLAC. */
export interface TipoProduccion {
  /** p. ej. "Publicado en revista especializada". */
  tipo: string;
  n_productos: number;
  /** Cuántos llevan el chulo de avalado en la última convocatoria. */
  avalados: number;
}

/** Grupo de GrupLAC que declara publicaciones del autor. */
export interface GrupoGruplacProduccion {
  /** nro de GrupLAC (dígitos), no el código COL…. */
  gruplac_group_id: string;
  nme_grupo_gr: string | null;
  n_pubs: number;
}

/**
 * Producción declarada en GrupLAC. Cuenta PRODUCTOS de la extracción, no
 * publicaciones canónicas: `cruzados_en_bd` dice cuántos emparejaron con
 * nuestra base.
 */
export interface ProduccionGruplac {
  total_productos: number;
  avalados: number;
  no_avalados: number;
  cruzados_en_bd: number;
  anio_min: number | null;
  anio_max: number | null;
  tipos: TipoProduccion[];
  /** Categoría oficial obtenida en convocatoria. */
  categorias: CategoriaProduccion[];
  /** Categoría estimada por el sistema. No es la oficial. */
  categorias_proyectadas: CategoriaProyectadaGrupo[];
}

/** Categoría proyectada para las publicaciones de un grupo o autor. */
export interface CategoriaProyectadaGrupo {
  categoria: string;
  /** Top, Tipo A, Tipo B, DPC. */
  clase: string;
  n_pubs: number;
}

export interface AuthorProduccionGruplac extends ProduccionGruplac {
  author_id: number;
  grupos: GrupoGruplacProduccion[];
}

export interface GrupoProduccionGruplac extends ProduccionGruplac {
  gruplac_group_id: string;
  nme_grupo_gr: string | null;
}

/** Una categoría de producción con cuántas publicaciones se le proyectan. */
export interface CategoriaProyectada {
  categoria: string;
  clase: string;
  tipo: string;
  peso_relativo: number;
  peso_global: number;
  n_pubs: number;
}

/** Respuesta de GET /publications/proyeccion/resumen. */
export interface ProyeccionResumen {
  total_proyectadas: number;
  /** Artículos aún sin proyectar: el total no está completo mientras sea > 0. */
  sin_proyectar: number;
  categorias: CategoriaProyectada[];
}

/** Body de PATCH /authors/id/{id}: URLs de perfil, no ids sueltos. */
export interface AuthorUpdateRequest {
  name?: string;
  /**
   * Una persona puede tener VARIOS perfiles en la misma plataforma. Cada campo
   * acepta una URL suelta o una lista; la lista REEMPLAZA el conjunto completo
   * de esa plataforma (igual que `grupo_codes`). `[]` los quita todos; omitir
   * el campo no toca esa plataforma.
   */
  orcid_url?: string | string[];
  openalex_url?: string | string[];
  scopus_url?: string | string[];
  wos_url?: string | string[];
  cvlac_url?: string | string[];
  /** Reemplaza la lista completa. Omitir = no tocar grupos; `[]` = quitar todos. */
  grupo_codes?: string[];
  /** Guardar aunque la validación no pase el umbral. */
  force?: boolean;
  /** Tasa mínima de coincidencia para aprobar un id (default backend: 0.2). */
  min_match_rate?: number;
}

/** Validación de un id externo contra su plataforma de origen. */
export interface ExternalIdValidationResult {
  source: string;
  candidate_id: string;
  matched: number;
  total_from_source: number;
  author_pubs_in_db: number;
  match_rate: number;
  validated: boolean;
  message: string;
}

/**
 * Campo rechazado. Dos formas según la causa: URL ilegible (`url`) o
 * coincidencia insuficiente (`candidate_id` + `match_rate`).
 */
export interface SkippedField {
  candidate_id?: string;
  url?: string;
  match_rate?: number;
  reason: string;
}

/**
 * Respuesta de PATCH /authors/id/{id}.
 * OJO: las claves de updated/skipped son atributos del modelo (`orcid`,
 * `openalex_id`…), no los `*_url` del body.
 */
export interface AuthorUpdateResponse {
  author_id: number;
  updated_fields: Record<string, string | string[]>;
  skipped_fields: Record<string, SkippedField>;
  validation_results: ExternalIdValidationResult[];
  grupos: GrupoRead[];
  saved: boolean;
  message: string;
}
