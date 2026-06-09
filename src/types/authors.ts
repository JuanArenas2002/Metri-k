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
  member_ids?: number[];
}

/** Respuesta de GET /authors/id/{id}/group — consolidada a nivel de persona. */
export interface AuthorGroup {
  primary: AuthorRead;
  linked: AuthorRead[];
  /** IDs externos AGREGADOS de todo el grupo. */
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

export interface InventorySummary {
  total_products?: number;
  total_citations?: number;
  by_type?: Record<string, number>;
  by_source?: Record<string, number>;
  by_year?: Record<string, number>;
  [k: string]: unknown;
}

/** Respuesta de GET /authors/inventory */
export interface AuthorInventoryResponse {
  author: AuthorRead;
  summary: InventorySummary;
  products: InventoryProduct[];
}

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
