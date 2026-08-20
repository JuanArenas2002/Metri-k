// ── GrupLAC Producción Types ──────────────────────────────────────────────────

export interface ProduccionItem {
  'Código de Grupo': string;
  'Tipología': string;
  'Columna': string;
  'Subtipo': string | null;
  'Titulo': string;
  'Año': string;
  'Revista': string | null;
  'ISSN/ISBN': string | null;
  'DOI': string | null;
  'Editorial': string | null;
  'Autores/Tutor(es)': string | null;
  'Libro': string | null;
  'URL': string | null;
  'Asesor(es)': string | null;
}

export interface GrupoProduccionResponse {
  code: string;
  url_gruplac: string;
  produccion: ProduccionItem[];
}

// Research Group Types
export interface ResearchGroup {
  id: string;
  name: string;
  code: string;
  leader: string;
  category: string;
  institution: string;
  location: string;
  center: string;
  createdDate: string;
  area: string;
  groupLACUrl: string;
  researchLines: string[];
  website?: string;
  email?: string;
  interinstitucional: boolean;
  /** Número GrupLAC — requerido por el endpoint de actualización. */
  nroGruplac: string;
  /** Centros a los que pertenece el grupo (relación inversa centros_grupos). */
  centros: GroupCentro[];
}

/** Centro al que pertenece un grupo, tal como llega en el detalle del grupo. */
export interface GroupCentro {
  id: number;
  codigo: string;
  nombre: string;
  siglas: string | null;
}

/** Un punto del historial de categorías Minciencias de un integrante. */
export interface HistorialCategoriaItem {
  convocatoria_numero: number;
  convocatoria_anio: number;
  convocatoria_nombre: string;
  categoria: string;
  nivel_formacion: string | null;
}

/* ── Centros ──────────────────────────────────────────────────────────── */

interface CentroBase {
  id: number;
  codigo: string;
  nombre: string;
  siglas: string | null;
  fecha_creacion: string | null;
  director: string | null;
  estado: string;
}

/** Centro tal como llega del listado (GET /centros). */
export interface Centro extends CentroBase {
  grupos_count: number;
}

/** Grupo asociado a un centro (en el detalle). */
export interface CentroGrupo {
  id: number;
  nro_gruplac: string;
  cod_minciencias: string | null;
  nombre: string;
  clasificacion: string | null;
}

/** Detalle del centro con sus grupos (GET /centros/{id}). */
export interface CentroDetalle extends CentroBase {
  grupos: CentroGrupo[];
  grupos_count?: number;
}

/** Payload para crear/actualizar un centro (todos opcionales en update). */
export interface CentroInput {
  codigo?: string;
  nombre?: string;
  siglas?: string | null;
  fecha_creacion?: string | null;
  director?: string | null;
  estado?: string;
}

export interface AsociarGruposResult {
  existe: boolean;
  asociados: number;
  ids_asociados: number[];
  no_encontrados: number[];
}

// Researcher Types
export interface Researcher {
  id: string;
  name: string;
  specialty: string;
  hIndex: number;
  profileImage?: string;
  active?: boolean;
  timeActive?: string;
  /** Última categoría Minciencias del integrante (si el backend la expone). */
  categoria?: string | null;
  /** Identificadores del integrante (CvLAC, ORCID, …) con su URL. */
  identificadores?: { tipo: string; url: string }[];
  /** Redes sociales del integrante con su URL. */
  redes_sociales?: { red_social: string; url: string }[];
  /** Periodos de vinculación del integrante al grupo. */
  periodos?: { fecha_inicio: string | null; fecha_fin: string | null; estado: boolean | null; tiempo_activo: string | null }[];
}

// KPI Types
export interface KPIMetric {
  id: string;
  label: string;
  value: number;
  icon: string;
  period?: string;
  trend?: number;
  secondaryValue?: number;
  secondaryPeriod?: string;
}

// Secondary Metrics Types
export interface SecondaryMetric {
  id: string;
  label: string;
  value: number;
  icon: string;
  description: string;
}

// Chart Data Types
export interface ChartDataPoint {
  label: string;
  value: number;
  gradient?: {
    from: string;
    to: string;
  };
}

export interface LineChartPoint {
  year: string;
  category: string;
  value: number;
}

// ODS Types
export interface ODS {
  id: string;
  code: number;
  title: string;
  icon: string;
  color: string;
  description: string;
}

// Navigation Types
export interface NavItem {
  id: string;
  label: string;
  icon: string;
  href: string;
  isActive?: boolean;
}

// User Types
export interface User {
  id: string;
  username: string;
  role: string;
  institution: string;
  avatar?: string;
}

// ── Mantenimiento · realineación de fuentes por DOI ──────────────────────────

/** Un movimiento individual de un registro de fuente entre canónicos. */
export interface RealignSourceMove {
  source: string;
  record_id: number;
  doi: string;
  from_canonical: number;
  to_canonical: number;
}

/** Respuesta de POST /publications/realign-sources-by-doi */
export interface RealignSourcesResult {
  dry_run: boolean;
  /** Registros de fuente que se moverían (dry_run) / se movieron. */
  total_relinked: number;
  /** Desglose por fuente: { openalex: 418, scopus: 208, ... } */
  relinked_by_source: Record<string, number>;
  canonicals_affected: number;
  /** Publicaciones que pasan de 0 fuentes a >0. */
  empty_publications_recovered: number;
  ambiguous_dois_skipped: number;
  /** Muestra de movimientos (máx 50). */
  sample_moves: RealignSourceMove[];
}

// Extended Researcher Profile Types
export interface Publication {
  id: string;
  title: string;
  year: number;
  type: string; // 'journal' | 'conference' | 'book' | 'article' | 'GNC' | 'DTI' | 'ASC' | 'FRH' | etc.
  subtype?: string;
  journal?: string;
  doi?: string;
  url?: string;
  status: string; // 'published' | 'pending' | 'in_press' | 'Publicado' | 'Pendiente Aval' | etc.
}

export interface ProductionMetrics {
  gnc: number;
  dti: number;
  asc: number;
  frh: number;
  projects: number;
}

export interface ResearchProject {
  id: string;
  title: string;
  startDate: string;
  endDate?: string;
  budget?: number;
  role: 'principal' | 'co-researcher' | 'consultant';
  status: 'active' | 'completed' | 'paused';
  odsRelated?: number[];
}

export interface WorkExperience {
  id: string;
  position: string;
  institution: string;
  startDate: string;
  endDate?: string;
  description?: string;
  current?: boolean;
}

export interface Certification {
  id: string;
  title: string;
  issuer: string;
  issueDate: string;
  expiryDate?: string;
  credentialUrl?: string;
}

export interface ResearcherProfile {
  id: number;
  name: string;
  normalizedName: string;
  orcid?: string;
  openalexId?: string;
  scopusId?: string;
  wosId?: string;
  cvlacId?: string;
  googleScholarId?: string | null;
  /**
   * TODOS los ids por plataforma: `{ scopus: ['111','222'] }`. Los campos
   * sueltos de arriba solo traen el principal de cada fuente.
   */
  externalIdsAll?: Record<string, string[]>;
  cedula?: string | null;
  isInstitutional: boolean;
  publicationCount: number;
  /** Si no es null, este perfil es secundario y apunta al principal del grupo. */
  primaryAuthorId?: number | null;
  createdAt: string;
  updatedAt: string;
  // Optional fields (for future expansion)
  email?: string;
  phone?: string;
  bio?: string;
  profileImage?: string;
  specialty?: string;
  institution?: string;
  degree?: string;
  researchCategory?: string;
  researchLines?: string[];
  hIndex?: number;
  citationCount?: number;
  documents?: number;
  groupId?: string;
  groupName?: string;
  socialLinks?: {
    orcid?: string;
    googleScholar?: string;
    researchGate?: string;
    linkedin?: string;
  };
}

// ── Author Charts Metrics Types ───────────────────────────────────────────────

export interface PlatformMetrics {
  platform: string;
  total_publications: number;
  total_citations: number;
  h_index: number;
  cpp: number;
}

export interface AuthorGeneralMetrics {
  total_publications: number;
  total_citations: number;
  h_index: number;
  cpp: number;
  avg_publications_per_year: number;
  years_active_count: number;
  years_active_from: number;
  years_active_to: number;
  most_cited_pub_count: number;
}

export interface AuthorPublicationByYear {
  year: number;
  publications_count: number;
  citations_count: number;
  avg_citations_per_pub: number;
}

export interface AuthorPublicationType {
  type_name: string;
  count: number;
  percentage: number;
}

export interface AuthorTopJournal {
  journal_name: string;
  publications_count: number;
  total_citations: number;
  avg_citations: number;
  issn?: string;
}

export interface AuthorOpenAccess {
  open_access_count: number;
  open_access_percentage: number;
  total_with_oa_status: number;
  oa_status_distribution: Record<string, number>;
}

export interface AuthorChartsMetrics {
  author_id: number;
  author_name: string;
  orcid?: string;
  platforms?: PlatformMetrics[];
  general_metrics: AuthorGeneralMetrics;
  publications_by_year: AuthorPublicationByYear[];
  publication_types: AuthorPublicationType[];
  top_journals: AuthorTopJournal[];
  open_access: AuthorOpenAccess;
  institutional_publications: number;
  languages: Record<string, number>;
}

// ── Author Inventory Types ────────────────────────────────────────────────────

export interface InventoryProduct {
  id: number;
  title: string;
  doi?: string;
  publication_year?: number;
  publication_date?: string;
  publication_type?: string;
  source_journal?: string;
  issn?: string;
  citation_count: number;
  is_open_access?: boolean;
  field_provenance?: Record<string, string>;
  sources: string[];
  source_links: Record<string, string>;
}

export interface InventoryTypeSummary {
  publication_type: string;
  count: number;
}

export interface InventorySourceSummary {
  source: string;
  count: number;
}

export interface InventoryYearSummary {
  year?: number;
  count: number;
}

export interface InventorySummaryData {
  /** De TODO el inventario de la persona, no de la página devuelta. */
  total_products: number;
  total_citations: number;
  /** Opcional: backends anteriores a este campo no lo envían. */
  total_open_access?: number;
  by_type: InventoryTypeSummary[];
  by_source: InventorySourceSummary[];
  by_year: InventoryYearSummary[];
  sources_coverage: Record<string, number>;
}

export interface AuthorInventoryResponse {
  author: {
    id: number;
    name: string;
    pub_count: number;
    scopus_id?: string;
    orcid?: string;
  };
  summary: InventorySummaryData;
  products: InventoryProduct[];
}

// ── Publications List Types ───────────────────────────────────────────────────

export interface EstadoPublicacion {
  id: string | number;
  nombre: string;
}

export interface EstadoCatalog {
  id: number;
  nombre: string;
  descripcion?: string;
}

export interface PublicationRead {
  id: number;
  title: string;
  doi?: string;
  publication_year?: number;
  publication_type?: string;
  source_journal?: string;
  citation_count: number;
  citations_by_source?: Record<string, number> | null;
  is_open_access?: boolean;
  is_institutional?: boolean;
  institutional_authors_count?: number;
  sources_count?: number;
  field_provenance?: Record<string, string>;
  sources?: string[];
  source_links?: Record<string, string>;
  estado?: EstadoPublicacion | null;
  categoria_minciencias?: CategoriaMinciencias | null;
  /** Categoría obtenida en convocatoria: "Artículos de investigación Con Calidad A1". */
  nme_categoria_pd?: string | null;
  /** Tipo de producto tal y como lo declara el grupo en GrupLAC. */
  gruplac_product_type?: string | null;
  /** Chulo de avalado en la última convocatoria. null si no está en GrupLAC. */
  gruplac_avalado?: boolean | null;
  /**
   * Categoría PROYECTADA por el sistema (ART_OPEN_A1, ART_B…). Solo se muestra
   * cuando no hay `nme_categoria_pd` oficial, y siempre marcada con asterisco.
   */
  categoria_proyectada?: string | null;
  /** Cuartil con el que se proyectó (Q1..Q4). */
  cuartil_proyectado?: string | null;
}

export interface CategoriaMinciencias {
  nme_clase_pd: string;
  nme_tipo_medicion_pd: string;
  nme_tipologia_pd: string;
  cod_grupo_gr: string;
  nme_grupo_gr: string;
  nme_convocatoria: string;
}

export interface DatosAbiertos {
  open_data_record_id: number;
  id_producto_pd: string;
  nme_clase_pd: string;
  nme_tipo_medicion_pd: string;
  nme_tipologia_pd: string;
  cod_grupo_gr: string;
  nme_grupo_gr: string;
  nme_convocatoria: string;
  ano_convo?: string;
  match_score: number;
  match_method: string;
}

export interface PublicationFilters {
  search?: string;
  year_from?: number;
  year_to?: number;
  publication_type?: string;
  source?: string;
  is_open_access?: boolean;
  institutional_only?: boolean;
  needs_review?: boolean;
  con_datos_abiertos?: boolean;
  page?: number;
  page_size?: number;
  /**
   * Orden aplicado en el SERVIDOR, sobre el conjunto filtrado completo (no
   * sobre la página). Columnas admitidas: publication_year | title |
   * citation_count | publication_type | source_journal | created_at.
   */
  order_by?: string;
  order?: 'asc' | 'desc';
}

export interface PublicationsPaginatedResponse {
  items: PublicationRead[];
  total: number;
  page: number;
  page_size: number;
  pages?: number;        // legacy
  total_pages?: number;  // API actual
}

// ── Publication Detail Types ──────────────────────────────────────────────────

export interface PublicationAuthor {
  author_id: number;
  author_name: string;
  is_institutional: boolean;
  is_corresponding?: boolean;
  author_position: number;
  orcid?: string;
  scopus_id?: string;
  openalex_id?: string;
  profile_links?: Record<string, string>;
}

export interface ExternalRecord {
  id: number;
  source_name: string;
  source_id: string;
  doi?: string;
  status: 'matched' | 'new_canonical' | 'manual_review' | 'pending' | 'rejected';
  match_score?: number;
}

export interface PublicationDetailRead extends PublicationRead {
  abstract?: string;
  keywords?: string;
  issn?: string;
  language?: string;
  oa_status?: string;
  first_author?: string;
  page_range?: string;
  publisher?: string;
  field_conflicts?: Record<string, unknown>;
  external_records?: ExternalRecord[];
  authors?: PublicationAuthor[];
  datos_abiertos?: DatosAbiertos[];
}

// ── Enrich by DOI Types ───────────────────────────────────────────────────────

export interface EnrichPlatformResult {
  found: boolean;
  source_id?: string;
  citations?: number;
  error?: string;
}

export interface EnrichByDoiResponse {
  doi: string;
  canonical_id: number | null;
  platforms: Record<string, EnrichPlatformResult>;
  records_ingested: number;
  reconciliation: Record<string, number> | null;
  enrichment: {
    sources_used: string[];
    fields_filled: string[];
    fields_updated: string[];
    total_changes: number;
    citation_count: number;
    citations_by_source: Record<string, number>;
  } | null;
  publication: Record<string, unknown> | null;
}


// ── Statistics Types ──────────────────────────────────────────────────────────

export interface PubByYear {
  year: number;
  count: number;
}

export interface FieldCoverage {
  total: number;
  with_doi: number;
  with_journal: number;
  with_issn: number;
  with_year: number;
  with_type: number;
  with_language: number;
  with_oa_info: number;
}

// ── Scopus Analysis Types ─────────────────────────────────────────────────────
// Scopus Analysis Types
export interface PublicationByYear {
  year: number;
  count: number;
  percentage: number;
  citations: number;
  avg_citations_per_publication: number;
}

export interface CitationByYear {
  year: number;
  citations: number;
  publications: number;
}

export interface PublicationDetail {
  id: number;
  title: string;
  year: number;
  doi?: string;
  citations: number;
  publication_type: string;
  source_journal?: string;
  url?: string;
  authors_count?: number;
  is_open_access?: boolean;
}

export interface ScopusStatistics {
  total_publications: number;
  total_citations: number;
  min_year: number;
  max_year: number;
  avg_per_year: number;
  peak_year: number;
  peak_publications: number;
  active_years: number;
  h_index: number;
  citation_per_publication: number;
  percent_cited: number;
  publications_by_year: PublicationByYear[];
  citations_by_year: CitationByYear[];
  publications_detail: PublicationDetail[];
}

// ── Author IDs Coverage Types ─────────────────────────────────────────────────

export interface AuthorIdsCoverage {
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

export interface ScopusAnalysisResponse {
  success: boolean;
  message: string;
  query_used: string;
  total_publications: number;
  total_citations: number;
  statistics: ScopusStatistics;
  publications_by_year: PublicationByYear[];
  citations_by_year: CitationByYear[];
  publications_detail: PublicationDetail[];
  top_cited_publications: PublicationDetail[];
  publication_types_distribution: Record<string, number>;
  journals_distribution: Record<string, number>;
  findings_positive?: string[];
  findings_negative?: string[];
  findings_notes?: string[];
  generated_at: string;
}

// ── Manual Review / External Records Types ────────────────────────────────────

export interface ActionItem {
  id: number;
  source_name: 'scopus' | 'openalex' | 'wos' | 'cvlac' | 'datos_abiertos' | string;
  title: string;
  doi: string | null;
  publication_year: number | null;
  match_score: number | null;
  match_type: string | null;
  suggested_canonical_id: number | null;
  suggested_canonical_title: string | null;
  suggested_canonical_doi: string | null;
  recommended_action: 'link_suggested' | 'create_new_canonical';
  resolve_hint: string;
}

export interface ActionGroup {
  status: 'manual_review' | 'pending' | 'rejected';
  count: number;
  description: string;
  items: ActionItem[];
}

export interface ActionQueueResponse {
  groups: ActionGroup[];
}

export interface ManualReviewItem {
  id: number;
  source_name: string;
  title: string;
  doi: string | null;
  publication_year: number | null;
  match_score: number | null;
  candidate_title: string | null;
  candidate_id: number | null;
}

export interface BulkResolveRequest {
  action: 'link_suggested' | 'reject_all' | 'reset_pending';
  min_score: number;
  source: string | null;
  dry_run: boolean;
}

export interface BulkResolveResult {
  linked: number;
  rejected: number;
  reset: number;
  skipped: number;
  dry_run: boolean;
}

export interface ExternalRecordStatusSummary {
  manual_review: number;
  pending: number;
  rejected: number;
  matched?: number;
  [key: string]: number | undefined;
}

// ── Data Quality Types ────────────────────────────────────────────────────────

export interface FieldConflictsMap {
  [fieldName: string]: { [source: string]: string };
}

export interface PublicationWithConflicts extends PublicationRead {
  field_conflicts?: FieldConflictsMap | null;
}

export interface DQDuplicatePair {
  canonical_id_1: number;
  canonical_id_2: number;
  doi_1?: string | null;
  doi_2?: string | null;
  title_1: string;
  title_2: string;
  type_1?: string | null;
  type_2?: string | null;
  year_1?: number | null;
  year_2?: number | null;
  authors_1?: string[];
  authors_2?: string[];
  similarity_score: number;
  match_method: 'title' | 'doi' | 'translated_title' | string;
  translated_title_1?: string | null;
  translated_title_2?: string | null;
  status?: 'pending' | 'merged' | 'dismissed';
  same_doi?: boolean;
  same_year?: boolean;
  recommendation?: 'merge' | 'review' | 'keep_both';
  author_similarity?: number;
}

export interface DQDuplicatesSummary {
  total_pairs: number;
  high_confidence: number;
  medium_confidence: number;
  low_confidence: number;
  same_doi_different_id: number;
  translation_matches?: number;
  pairs: DQDuplicatePair[];
}

export interface AutoMergeResult {
  merged_count?: number;
  would_merge?: number;
  dry_run: boolean;
  pairs?: DQDuplicatePair[];
  [key: string]: unknown;
}

// ── Revistas Types ────────────────────────────────────────────────────────────

export interface RevistaCoberturaItem {
  anio_inicio: number;
  anio_fin: number;
}

export interface RevistaFuente {
  source_id: string;
  titulo: string;
  [key: string]: unknown;
}

export interface RevistaCategoriaMetrica {
  cuartil: string;
  categoria: string;
}

export interface RevistaMetricaAnual {
  anio: number;
  cuartil?: string;
  sjr?: number;
  h_index?: number;
  total_docs?: number;
  total_docs_3years?: number;
  total_citas_3years?: number;
  citas_por_doc?: number;
  categorias?: RevistaCategoriaMetrica[] | string;
}

/** Historial de clasificación Publindex (Minciencias) por convocatoria. */
export interface RevistaPublindexHistorial {
  ibn?: string;
  clasificacion?: string; // A1 | A2 | B | C
  issn?: string;
  vigencia?: string; // p.ej. "2021 - 2023"
}
export interface RevistaPublindexHomologada {
  calificacion?: string; // A1 | A2 | B | C
  vigencia?: string;
  sires?: string;
}
/** Bloque Publindex del servicio de Revistas. `null` = la revista NO pertenece a Publindex. */
export interface RevistaPublindex {
  clasificacion_actual?: string | null;
  historial?: RevistaPublindexHistorial[];
  homologadas_historial?: RevistaPublindexHomologada[];
}

export interface RevistaRead {
  source_id?: string;
  titulo: string;
  tipo?: string;
  issn_print?: string;
  eissn?: string;
  editorial?: string;
  pais?: string;
  region?: string;
  open_access?: boolean | string | null;
  coverage?: string;
  areas_tematicas?: string[] | string;
  metricas_anuales?: RevistaMetricaAnual[];
  organismo_responsable?: string | null;
  naturaleza_publicacion?: string | null;
  indizaciones?: string | string[] | null;
  derechos_uso?: string | null;
  arbitrada?: string | null;
  frecuencia?: string | null;
  notas?: string | null;
  cobertura?: RevistaCoberturaItem[];
  scopus_activa?: boolean | null;
  descontinuada_scopus?: boolean | null;
  apc_usd?: number | null;
  fuentes?: RevistaFuente;
  metrica_del_anio?: RevistaMetricaAnual | null;
  anio_consultado?: number;
  anio_encontrado?: number;
  publindex?: RevistaPublindex | null;
}

export interface RevistaSearchItem {
  source_id: string;
  titulo: string;
  issn_print?: string;
  eissn?: string;
  editorial?: string;
  pais?: string;
  areas_tematicas?: string[] | string;
}

export interface RevistaSearchResponse {
  total: number;
  resultados: RevistaSearchItem[];
}

// ── Revista Filtro Avanzado Types ─────────────────────────────────────────────

export interface QsBroadArea {
  id: number;
  nombre: string;
}

export interface QsSubject {
  id: number;
  nombre: string;
  broads: QsBroadArea[];
}

export interface AsjcCode {
  asjc_code: string;  // 4 dígitos, ej "1204"
  nombre: string;
  qs_subjects: { id: number; nombre: string }[];
}

export interface QsBroadResponse {
  qs_broad_areas: QsBroadArea[];
}

export interface QsSubjectResponse {
  qs_subject_areas: QsSubject[];
}

export interface AsjcCodeResponse {
  asjc_codes: AsjcCode[];
}

export interface ClasificacionSeleccion {
  broadIds: number[];
  subjectIds: number[];
  asjcCodes: string[];
}

export interface RevistaFiltroItem {
  titulo: string;
  issn_print?: string;
  eissn?: string;
  tipo?: string;
  areas_tematicas?: string[];
  open_access?: boolean;
  pais?: string;
  pais_iso2?: string;
  editorial?: string;
  match_count?: number;
  apc_usd?: number;
  cobertura_periodos?: { inicio: number; fin: number | null }[];
  ultima_metrica?: { cuartil: string | null; sjr: number | null; anio: number | null };
}

export interface RevistaFiltroResponse {
  total: number;
  resultados: RevistaFiltroItem[];
  offset?: number;
  limit?: number;
}

/* ── Alta de publicaciones por DOI (POST /publications/add-by-doi) ────────── */

/** Detalle por plataforma consultada. */
export interface PlatformHit {
  found: boolean;
  source_id?: string;
  citations?: number;
  error?: string;
}

export type AddByDoiStatus = 'created' | 'updated' | 'not_found' | 'error' | 'invalid_doi';

/** Una fila del resultado. Los campos varían según `status`. */
export interface AddByDoiItem {
  /** Normalizado, salvo en `invalid_doi`: ahí viene tal como lo pegó el usuario. */
  doi: string;
  status: AddByDoiStatus;
  error?: string;
  canonical_id?: number;
  title?: string;
  platforms?: Record<string, PlatformHit>;
  records_ingested?: number;
  institutional_authors_count?: number;
  institutional_authors?: { author_id: number; name: string }[];
  warning?: string | null;
}

export interface AddByDoiResumen {
  created: number;
  updated: number;
  not_found: number;
  error: number;
  invalid_doi: number;
}

export interface AddByDoiResponse {
  total_recibidos: number;
  total_procesados: number;
  resumen: AddByDoiResumen;
  /** Publicaciones marcadas institucionales sin ningún autor institucional. */
  sin_autor_institucional: number;
  results: AddByDoiItem[];
}

/** Institución del catálogo (GET /catalogs/institutions). */
export interface Institution {
  id: number;
  name: string;
  ror_id?: string | null;
  country?: string | null;
  type?: string | null;
}
