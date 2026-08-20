

/**
 * API Service Configuration
 * Centralized API client for all backend requests using Axios
 */

import axios, { AxiosInstance } from 'axios';
import { toast } from '@juanarenas31/metrik-ui';
import { getToken, clearToken } from '../auth/token';
import type {
  Centro,
  CentroDetalle,
  CentroInput,
  AsociarGruposResult,
  AddByDoiResponse,
  Institution,
  PublicationDetailRead,
  AuthorInventoryResponse,
} from '../types';
import type {
  ExcludePublicationRef,
  ExcludePublicationResult,
  PublicationExistsResult,
} from '../types/publications';
import type {
  AuthorGroup,
  AuthorRead,
  LinkAuthorsResult,
  UnlinkAuthorsResult,
  AuthorPublication,
  Coauthor,
  SharedPublicationsResponse,
  SourcePublicationsResponse,
  IdsCoverage,
  DuplicateGroup,
  SimilarAuthor,
  ExternalIdConflict,
  AuthorUpdateRequest,
  AuthorUpdateResponse,
  AuthorGruposResponse,
  AuthorProduccionGruplac,
  AuthorProduccionTipologia,
  GrupoProduccionGruplac,
  ProyeccionResumen,
  GrupoRead,
  GrupoGruplac,
} from '../types/authors';
import type { PlatformConfigResponse, PlatformConfigSection } from '../types/config';
import type { JobRun } from '../types/jobs';
import type {
  InstitutionalityResult,
  ExclusionEntry,
  AnalyzeSummary,
} from '../types/institutionality';

/**
 * Params aceptados por GET /revistas/filtrar.
 * - `cuartil` puede pasarse como string[] (["Q1","Q2"]) o string ("Q1;Q2");
 *   el cliente lo serializa con `;` antes de enviarlo.
 */
export interface FiltroRevistasParams {
  tipo?: string;
  open_access?: boolean;
  frecuencia?: string;
  pais?: string;
  cobertura_desde?: number;
  cobertura_hasta?: number;
  apc_min?: number;
  apc_max?: number;
  cuartil?: string[] | string;
  editorial?: string;
  qs_broad?: number[] | string;
  qs_subject?: number[] | string;
  asjc_code?: string[] | string;
  limit?: number;
  offset?: number;
}

/**
 * Params aceptados por GET /revistas/filtrar/excel.
 * Aplica exactamente los mismos filtros que /revistas/filtrar, para que
 * el Excel exportado coincida con lo que ve el usuario en pantalla.
 */
export type FiltroRevistasExcelParams = FiltroRevistasParams;

/**
 * Serializa params al formato esperado por los endpoints de revistas:
 * - arrays → join con ';'
 * - undefined / null / '' → omitidos
 * - 'cuartil' arrays → join con ';' (idéntico, alias explícito por compat)
 */
function buildRevistaQuery(
  params: Record<string, unknown>
): Record<string, string | number | boolean> {
  const out: Record<string, string | number | boolean> = {};
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined || v === null || v === '') continue;
    if (Array.isArray(v)) {
      if (v.length === 0) continue;
      out[k] = v.join(';');
    } else {
      out[k] = v as string | number | boolean;
    }
  }
  return out;
}

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL as string;
const API_TIMEOUT = parseInt(import.meta.env.VITE_API_TIMEOUT as string);

// Llave para el header X-API-Key que exigen los servicios :8000 y :8001
// (toda ruta salvo /docs, /health). Configurada en .env, nunca hardcoded.
const API_KEY = import.meta.env.VITE_API_KEY as string;

/**
 * Axios instance with default configuration
 */
const axiosInstance: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: API_TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
    'X-API-Key': API_KEY,
  },
});

// Adjunta el JWT en cada petición (el header sobreescribe el default si hay token).
axiosInstance.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

/**
 * Response interceptor for error handling
 */
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    // Deja pasar las cancelaciones (AbortController) sin convertirlas en error real.
    if (axios.isCancel(error) || error?.code === 'ERR_CANCELED' || error?.name === 'CanceledError') {
      throw error;
    }
    // 401 → token expirado/inválido: limpia y manda a login. 403 → falta permiso: avisa, no redirige.
    if (error.response?.status === 401 && !error.config?.url?.includes('/auth/login')) {
      clearToken();
      if (!location.pathname.startsWith('/login')) location.href = '/login';
    } else if (error.response?.status === 403) {
      toast.error('No tienes permiso para esta acción');
    }
    if (error.response) {
      // Prioriza el `detail` de FastAPI ({"detail": "..."}); cae a un mensaje genérico.
      const detail = error.response.data?.detail;
      const msg = typeof detail === 'string' && detail
        ? detail
        : `API Error: ${error.response.status} ${error.response.statusText || error.message}`;
      const err = new Error(msg) as Error & { status?: number; detail?: unknown };
      err.status = error.response.status;
      err.detail = detail;
      throw err;
    } else if (error.request) {
      // Request was made but no response
      throw new Error('No response from server');
    } else {
      // Other errors
      throw new Error(error.message || 'Unknown error');
    }
  }
);

/**
 * Axios instance for scrap_mincien (GrupLAC) service on port 8001.
 * Uses direct URL since CORS is enabled on the backend.
 */
export const grupalcAxiosInstance: AxiosInstance = axios.create({
  baseURL: (import.meta.env.VITE_GRUPLAC_BASE_URL as string) || 'http://localhost:8001',
  timeout: API_TIMEOUT,
  headers: { 'Content-Type': 'application/json', 'X-API-Key': API_KEY },
});

grupalcAxiosInstance.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

grupalcAxiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    // Deja pasar las cancelaciones (AbortController) sin convertirlas en error real.
    if (axios.isCancel(error) || error?.code === 'ERR_CANCELED' || error?.name === 'CanceledError') {
      throw error;
    }
    // Mismo contrato que axiosInstance: el JWT es el del auth central (:8000), así que
    // 401 → token muerto: limpia y manda a login. 403 → falta `grupos:write`: avisa.
    if (error.response?.status === 401) {
      clearToken();
      if (!location.pathname.startsWith('/login')) location.href = '/login';
    } else if (error.response?.status === 403) {
      // El backend manda { detail: "Permiso insuficiente. Requiere: grupos:write" }.
      const detail = error.response.data?.detail;
      toast.error(typeof detail === 'string' && detail ? detail : 'No tienes permiso para esta acción');
    }
    if (error.response) {
      // Prioriza el `detail` de FastAPI ({ "detail": "..." }) y propaga status + detail
      // para que las vistas puedan distinguir 404/409/422 y mostrar el mensaje real.
      const detail = error.response.data?.detail;
      const msg = typeof detail === 'string' && detail
        ? detail
        : `API Error: ${error.response.status} ${error.response.statusText || error.message}`;
      const err = new Error(msg) as Error & { status?: number; detail?: unknown };
      err.status = error.response.status;
      err.detail = detail;
      throw err;
    } else if (error.request) {
      throw new Error('No response from server');
    } else {
      throw new Error(error.message || 'Unknown error');
    }
  }
);

/**
 * Separate axios instance for the revistas service (http://127.0.0.1:8002).
 * Requests use relative paths (/revistas/...) so Vite dev proxy forwards them to the target — no CORS.
 */
const revistaAxiosInstance: AxiosInstance = axios.create({
  baseURL: '/',
  timeout: API_TIMEOUT,
  headers: { 'Content-Type': 'application/json' },
});

// Adjunta el MISMO JWT del login central para que revistas reconozca la sesión
// (igual que axiosInstance y grupalcAxiosInstance). Sin esto, revistas da 401.
revistaAxiosInstance.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

revistaAxiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (axios.isCancel(error) || error?.code === 'ERR_CANCELED' || error?.name === 'CanceledError') {
      throw error;
    }
    if (error.response) {
      const detail = error.response.data?.detail;
      const msg = typeof detail === 'string' && detail
        ? detail
        : `API Error: ${error.response.status} ${error.response.statusText || error.message}`;
      const err = new Error(msg);
      (err as Error & { status?: number }).status = error.response.status;
      throw err;
    } else if (error.request) {
      throw new Error('No response from server');
    } else {
      throw new Error(error.message || 'Unknown error');
    }
  }
);

/**
 * API Client Methods
 */
export const api = {
  /**
   * Get author details by ID
   */
  async getAuthorById(authorId: string | number) {
    const response = await axiosInstance.get(`/authors/id/${authorId}`);
    return response.data;
  },

  /**
   * Editar perfil de autor. PATCH /authors/id/{id}  🔒 authors:write
   * El backend valida cada URL contra su plataforma; los campos que no superan
   * `min_match_rate` vuelven en `skipped_fields` (reenviar con force=true).
   */
  async updateAuthorProfile(
    authorId: string | number,
    body: AuthorUpdateRequest,
  ): Promise<AuthorUpdateResponse> {
    const response = await axiosInstance.patch(`/authors/id/${authorId}`, body);
    return response.data;
  },

  /** Grupos declarados del autor (editables). GET /authors/id/{id}/grupos */
  async getAuthorGrupos(authorId: string | number): Promise<GrupoRead[]> {
    const response = await axiosInstance.get(`/authors/id/${authorId}/grupos`);
    return response.data;
  },

  /**
   * Sugerencias: grupos GrupLAC que comparten identificador con el autor.
   * GET /authors/id/{id}/grupos-gruplac — no guarda nada.
   * Ya vienen filtrados por vinculación vigente; `incluirInactivos` trae también
   * aquellos de los que el investigador ya salió (llegan con `activo: false`).
   */
  async getAuthorGruposGruplac(
    authorId: string | number,
    incluirInactivos = false,
  ): Promise<GrupoGruplac[]> {
    const response = await axiosInstance.get(`/authors/id/${authorId}/grupos-gruplac`, {
      params: incluirInactivos ? { incluir_inactivos: true } : undefined,
    });
    return response.data;
  },

  /** Catálogo de grupos para el selector. GET /authors/grupos?q= */
  async searchGrupos(q: string, signal?: AbortSignal): Promise<GrupoRead[]> {
    const response = await axiosInstance.get('/authors/grupos', { params: { q }, signal });
    return response.data;
  },

  /**
   * Grupos derivados de las publicaciones del autor — solo lectura.
   * GET /authors/id/{id}/grupos-minciencias
   */
  async getAuthorGruposMinciencias(authorId: string | number): Promise<AuthorGruposResponse> {
    const response = await axiosInstance.get(`/authors/id/${authorId}/grupos-minciencias`);
    return response.data;
  },

  /**
   * Producción del autor por tipología Minciencias (GNC/DTI/ASC/FRH) más el
   * desglose por categoría obtenida. Alimenta el gráfico "Producción por
   * Tipología" y los KPI del perfil.
   * GET /authors/id/{id}/produccion-tipologia
   */
  async getAuthorProduccionTipologia(
    authorId: string | number,
  ): Promise<AuthorProduccionTipologia> {
    const response = await axiosInstance.get(`/authors/id/${authorId}/produccion-tipologia`);
    return response.data;
  },

  /**
   * Producción del autor según la EXTRACCIÓN de GrupLAC: tipo de producto,
   * avalados y los grupos institucionales que la declararon.
   * GET /authors/id/{id}/produccion-gruplac
   */
  async getAuthorProduccionGruplac(
    authorId: string | number,
  ): Promise<AuthorProduccionGruplac> {
    const response = await axiosInstance.get(`/authors/id/${authorId}/produccion-gruplac`);
    return response.data;
  },

  /**
   * Lo mismo para un grupo. `cod` admite el nro de GrupLAC o el código COL….
   * GET /sources/gruplac/grupos/{cod}/produccion
   */
  async getGrupoProduccionGruplac(cod: string): Promise<GrupoProduccionGruplac> {
    const response = await axiosInstance.get(`/sources/gruplac/grupos/${cod}/produccion`);
    return response.data;
  },

  /**
   * Producción proyectada de la institución por categoría (ART_*). Estimación
   * a partir del cuartil de la revista y del acceso abierto, no la
   * categorización oficial de Minciencias.
   * GET /publications/proyeccion/resumen
   */
  async getProyeccionResumen(): Promise<ProyeccionResumen> {
    const response = await axiosInstance.get('/publications/proyeccion/resumen');
    return response.data;
  },


    /**
   * Obtener autores de una publicación
   * @param pubId ID de la publicación
   * @returns Lista de autores con metadatos
   */
  async getPublicationAuthors(pubId: string | number) {
    const response = await axiosInstance.get(`/publications/${pubId}/authors`);
    return response.data;
  },
  /**
   * Get list of authors (paginated)
   */
  async getAuthors(params?: { skip?: number; limit?: number; search?: string }) {
    const response = await axiosInstance.get('/authors', { params });
    return response.data;
  },

  /**
   * Lista paginada de autores. Params reales del backend (page/page_size),
   * a diferencia de getAuthors (skip/limit, que el backend ignora).
   */
  async listAuthors(params?: {
    page?: number; page_size?: number; search?: string;
    is_institutional?: boolean; has_orcid?: boolean; min_pubs?: number;
  }) {
    const response = await axiosInstance.get('/authors', { params });
    return response.data as {
      items: AuthorRead[]; total: number; page: number; page_size: number; pages: number;
    };
  },

  /**
   * Quick search authors by name (ILIKE) or exact ORCID — no pagination
   * Params: q (min 1 char), limit (default 20, max 100)
   */
  async searchAuthors(params: { q: string; limit?: number }) {
    const response = await axiosInstance.get('/authors/search', { params });
    return response.data;
  },

  /**
   * Get list of research groups
   */
  async getGroups(params?: { skip?: number; limit?: number; search?: string }) {
    const response = await axiosInstance.get('/groups', { params });
    return response.data;
  },

  /**
   * Get research group by ID or code
   */
  async getGroupById(groupId: string | number) {
    const response = await axiosInstance.get(`/groups/${groupId}`);
    return response.data;
  },

  /**
   * Get researchers by group ID
   */
  async getResearchersByGroup(groupId: string | number) {
    const response = await axiosInstance.get(`/groups/${groupId}/researchers`);
    return response.data;
  },

  /**
   * Get metrics/KPIs for a group
   */
  async getGroupMetrics(groupId: string | number) {
    const response = await axiosInstance.get(`/groups/${groupId}/metrics`);
    return response.data;
  },

  /**
   * Get productions/publications for a group
   */
  async getGroupProductions(groupId: string | number, params?: { type?: string; year?: number }) {
    const response = await axiosInstance.get(`/groups/${groupId}/productions`, { params });
    return response.data;
  },


  /**
   * Buscar autores por nombre u ORCID y retornar publicaciones
   * @param params { q: string, limit?: number, pub_limit?: number }
   */
  async searchAuthorsWithPublications(params: { q: string; limit?: number; pub_limit?: number }) {
    const response = await axiosInstance.get('/authors/search-with-publications', { params });
    return response.data;
  },

  /**
   * Get ODS contributions for a group
   */
  async getGroupODS(groupId: string | number) {
    const response = await axiosInstance.get(`/groups/${groupId}/ods`);
    return response.data;
  },

  /**
   * Get productions/publications for an author (paginated)
   * @deprecated Use getAuthorInventory instead
   */
  async getAuthorProductions(authorId: string | number, params?: { skip?: number; limit?: number; type?: string }) {
    const response = await axiosInstance.get(`/authors/inventory`, { params: { author_id: authorId, ...params } });
    return response.data;
  },

  /**
   * Get full inventory of an author via /authors/inventory?author_id=X
   * Returns author info, summary stats, and full product list with source links.
   */
  async getAuthorInventory(
    authorId: string | number,
    params?: {
      year?: number;
      publication_type?: string;
      source?: string;
      institutional_only?: boolean;
    }
  ) {
    const response = await axiosInstance.get('/authors/inventory', {
      params: { author_id: authorId, ...params },
    });
    return response.data;
  },

  /**
   * Get production metrics for an author (GNC, DTI, ASC, FRH, projects counts)
   */
  async getAuthorMetrics(authorId: string | number) {
    const response = await axiosInstance.get(`/authors/${authorId}/metrics`);
    return response.data;
  },

  /**
   * Get complete bibliometric metrics for an author from the local inventory.
   * Endpoint: GET /authors/charts/metrics/{author_id}
   */
  async getAuthorChartsMetrics(authorId: string | number) {
    const response = await axiosInstance.get(`/authors/charts/metrics/${authorId}`);
    return response.data;
  },

  /**
   * Get Scopus analysis charts for an author
   * Returns publications by year, citations by year, and detailed statistics
   * @param authorId - Author ID (required)
   * @param yearFrom - Optional starting year filter
   * @param yearTo - Optional ending year filter
   * @param campo - Optional disciplinary field (CIENCIAS_SALUD, CIENCIAS_BASICAS, INGENIERIA, CIENCIAS_SOCIALES, ARTES_HUMANIDADES)
   */
  async getAuthorChartsAnalysis(
    authorId: string | number,
    yearFrom?: number,
    yearTo?: number,
    campo?: string
  ) {
    const params = new URLSearchParams({ author_id: String(authorId) });
    if (yearFrom !== undefined) params.append('year_from', String(yearFrom));
    if (yearTo !== undefined) params.append('year_to', String(yearTo));
    if (campo) params.append('campo', campo);

    const response = await axiosInstance.post(`/authors/charts/analyze-default?${params.toString()}`);
    return response.data;
  },

  /**
   * Unified profile extraction — runs all available extractors.
   * By author_id: GET /authors/unified-profile?author_id={id}&reconcile={bool}
   * By ORCID:     GET /authors/unified-profile?orcid={orcid}&reconcile={bool}
   */
  async getUnifiedProfile(opts: {
    authorId?: string | number;
    orcid?: string;
    platforms?: string;
    reconcile?: boolean;
  }) {
    const params: Record<string, string> = {};
    if (opts.authorId != null) params.author_id = String(opts.authorId);
    if (opts.orcid)           params.orcid      = opts.orcid;
    if (opts.platforms)       params.platforms   = opts.platforms;
    if (opts.reconcile != null) params.reconcile = String(opts.reconcile);
    // This endpoint runs multiple extractors — allow up to 3 minutes
    const response = await axiosInstance.get('/authors/unified-profile', {
      params,
      timeout: 180_000,
    });
    return response.data;
  },

  /**
   * List canonical publications with filters (server-side pagination)
   */
  async getPublications(params?: {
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
    /** publication_year | title | citation_count | publication_type | source_journal | created_at */
    order_by?: string;
    order?: 'asc' | 'desc';
  }) {
    const response = await axiosInstance.get('/publications', { params });
    return response.data;
  },

  /**
   * Get distinct publication types that exist in the DB
   * Returns: string[]
   */
  async getPublicationTypes(): Promise<string[]> {
    const response = await axiosInstance.get('/publications/types');
    return response.data;
  },

  /**
   * Get all possible publication estados from catalog
   */
  async getPublicationEstados() {
    const response = await axiosInstance.get('/publications/estados');
    return response.data;
  },

  /**
   * Update the estado of a canonical publication
   */
  async updatePublicationEstado(pubId: number, estadoId: number) {
    const response = await axiosInstance.patch(`/publications/${pubId}/estado`, { estado_id: estadoId });
    return response.data;
  },

  /**
   * Get full detail of a single canonical publication
   */
  async getPublicationById(id: string | number): Promise<PublicationDetailRead> {
    const response = await axiosInstance.get(`/publications/${id}`);
    return response.data;
  },

  /**
   * ¿Existe ya esta publicación? GET /publications/exists
   * Resuelve un DOI al id canónico interno. El DOI se envía tal cual: la
   * normalización es del servidor.
   */
  async checkPublicationExists(params: { doi?: string; title?: string; year?: number }): Promise<PublicationExistsResult> {
    const response = await axiosInstance.get('/publications/exists', { params });
    return response.data;
  },

  /**
   * Get publication distribution by year
   * Returns: [{ year, count }, ...]
   */
  async getPublicationsByYear() {
    const response = await axiosInstance.get('/publications/by-year');
    return response.data;
  },

  /**
   * Get field coverage stats across all canonical publications
   */
  async getPublicationsFieldCoverage() {
    const response = await axiosInstance.get('/publications/field-coverage');
    return response.data;
  },

  // ── Identidad Unificada de Autores ──────────────────────────────────────────

  /**
   * Grupo de identidad de un autor. Resuelve al PRINCIPAL aunque se pase un
   * id secundario. Devuelve principal + perfiles vinculados + IDs externos
   * agregados del grupo. GET /authors/id/{id}/group
   */
  async getAuthorGroup(authorId: string | number, signal?: AbortSignal): Promise<AuthorGroup> {
    const response = await axiosInstance.get(`/authors/id/${authorId}/group`, { signal });
    return response.data;
  },

  /**
   * Vincula perfiles secundarios a un principal (no destructivo, reversible).
   * POST /authors/link. Errores 400/404 llegan con su `detail` (ver interceptor).
   */
  async linkAuthors(primaryId: number, linkIds: number[]): Promise<LinkAuthorsResult> {
    const response = await axiosInstance.post('/authors/link', {
      primary_id: primaryId,
      link_ids: linkIds,
    });
    return response.data;
  },

  /**
   * Revierte la vinculación de uno o más perfiles. POST /authors/unlink.
   */
  async unlinkAuthors(authorIds: number[]): Promise<UnlinkAuthorsResult> {
    const response = await axiosInstance.post('/authors/unlink', {
      author_ids: authorIds,
    });
    return response.data;
  },

  /** IDs externos compartidos por personas distintas. GET /authors/external-id-conflicts */
  async getExternalIdConflicts(params?: { page?: number; page_size?: number }): Promise<{ items: ExternalIdConflict[]; total: number }> {
    const response = await axiosInstance.get('/authors/external-id-conflicts', { params });
    return response.data;
  },

  /** Asigna un id externo a su dueño y lo quita del resto. POST /authors/external-id-conflicts/resolve */
  async resolveExternalIdConflict(source: string, external_id: string, keep_author_id: number): Promise<unknown> {
    const response = await axiosInstance.post('/authors/external-id-conflicts/resolve', {
      source, external_id, keep_author_id,
    });
    return response.data;
  },

  /**
   * Inventario del autor con toggle de consolidación.
   * include_linked=true (DEFAULT) → consolida todo el grupo; `author` = perfil principal.
   * include_linked=false → solo el perfil consultado.
   * GET /authors/inventory?author_id=...
   */
  async getAuthorInventoryGroup(
    authorId: string | number,
    params?: {
      include_linked?: boolean;
      limit?: number;
      offset?: number;
      year?: number;
      publication_type?: string;
      source?: string;
      institutional_only?: boolean;
    },
    signal?: AbortSignal,
  ): Promise<AuthorInventoryResponse> {
    const response = await axiosInstance.get('/authors/inventory', {
      params: { author_id: authorId, ...params },
      signal,
    });
    return response.data;
  },

  /**
   * Publicaciones del autor con toggle de consolidación.
   * GET /authors/id/{id}/publications
   */
  async getAuthorPublications(
    authorId: string | number,
    params?: {
      include_linked?: boolean;
      limit?: number;
      offset?: number;
      year?: number;
      publication_type?: string;
      source?: string;
    },
    signal?: AbortSignal,
  ): Promise<AuthorPublication[]> {
    const response = await axiosInstance.get(`/authors/id/${authorId}/publications`, {
      params,
      signal,
    });
    return response.data;
  },

  /**
   * Coautores — SIEMPRE consolidados por persona (cada coautor aparece una vez,
   * su perfil principal). include_linked solo amplía las pubs del autor consultado.
   * GET /authors/{id}/coauthors
   */
  async getAuthorCoauthors(
    authorId: string | number,
    params?: { include_linked?: boolean; limit?: number },
    signal?: AbortSignal,
  ): Promise<Coauthor[]> {
    const response = await axiosInstance.get(`/authors/${authorId}/coauthors`, {
      params,
      signal,
    });
    return response.data;
  },

  /**
   * Publicaciones compartidas entre varias personas — SIEMPRE por persona.
   * Cada author_id se resuelve a su persona (acepta ids secundarios).
   * GET /authors/shared-publications?author_ids=1,2,3
   */
  async getSharedPublications(
    params: {
      author_ids: number[] | string;
      match_type?: 'all' | 'any';
      page?: number;
      page_size?: number;
      year_from?: number;
      year_to?: number;
      publication_type?: string;
    },
    signal?: AbortSignal,
  ): Promise<SharedPublicationsResponse> {
    const { author_ids, ...rest } = params;
    const ids = Array.isArray(author_ids) ? author_ids.join(',') : author_ids;
    const response = await axiosInstance.get('/authors/shared-publications', {
      params: { author_ids: ids, ...rest },
      signal,
    });
    return response.data;
  },

  /**
   * Publicaciones por fuente — SIEMPRE consolidado.
   * GET /authors/{id}/source-publications
   */
  async getAuthorSourcePublications(
    authorId: string | number,
    params?: { year_from?: number; year_to?: number; publication_type?: string },
    signal?: AbortSignal,
  ): Promise<SourcePublicationsResponse> {
    const response = await axiosInstance.get(`/authors/${authorId}/source-publications`, {
      params,
      signal,
    });
    return response.data;
  },

  /**
   * Cobertura de IDs.
   * include_linked=true (DEFAULT) → cuenta personas (grupos colapsados).
   * include_linked=false → conteo crudo por fila Author (auditoría).
   * GET /authors/ids-coverage
   */
  async getAuthorIdsCoverage(params?: { include_linked?: boolean }): Promise<IdsCoverage> {
    const response = await axiosInstance.get('/authors/ids-coverage', { params });
    return response.data;
  },

  /**
   * Candidatos a vincular: grupos de posibles duplicados.
   * GET /authors/duplicates
   */
  async getAuthorDuplicates(
    params?: {
      min_group_size?: number;
      only_institutional?: boolean;
      page?: number;
      page_size?: number;
    },
    signal?: AbortSignal,
  ): Promise<DuplicateGroup[] | { items: DuplicateGroup[]; total?: number; page?: number; page_size?: number }> {
    const response = await axiosInstance.get('/authors/duplicates', { params, signal });
    return response.data;
  },

  /**
   * Candidatos a vincular: autores similares a uno dado.
   * GET /authors/id/{id}/similar
   */
  async getSimilarAuthors(
    authorId: string | number,
    params?: { threshold?: number; limit?: number },
    signal?: AbortSignal,
  ): Promise<SimilarAuthor[]> {
    const response = await axiosInstance.get(`/authors/id/${authorId}/similar`, {
      params,
      signal,
    });
    return response.data;
  },

  /**
   * Get current authenticated user
   */
  async getCurrentUser() {
    const response = await axiosInstance.get('/auth/me');
    return response.data;
  },

  /**
   * POST /auth/login — devuelve { access_token, token_type, user }. No requiere Bearer.
   */
  async login(email: string, password: string) {
    const response = await axiosInstance.post('/auth/login', { email, password });
    return response.data as {
      access_token: string;
      token_type: string;
      user: { id: number; email: string; full_name: string };
    };
  },

  /**
   * Enrich a publication by DOI — fetches live data from OpenAlex, Scopus, WoS.
   * This is a slow call (5–15s); only invoke on explicit user action.
   */
  async getPublicationGrupos(id: string | number) {
    const response = await axiosInstance.get(`/publications/${id}/grupos`);
    return response.data;
  },

  async getPublicationsByGrupo(
    cod_grupo_gr: string,
    params?: { page?: number; page_size?: number }
  ) {
    const response = await axiosInstance.get(`/publications/by-grupo/${cod_grupo_gr}`, { params });
    return response.data;
  },

  async enrichByDoi(doi: string) {
    const response = await axiosInstance.post('/publications/enrich-by-doi', { doi }, { timeout: 30000 });
    return response.data;
  },

  /**
   * Alta de publicaciones institucionales por DOI. 🔒 publications:write
   * POST /publications/add-by-doi — máx. 50 DOIs; cada uno consulta OpenAlex +
   * Scopus + WoS, así que la respuesta puede tardar minutos: timeout de 5 min.
   */
  async addPublicationsByDoi(
    dois: string[],
    institutionId?: number,
  ): Promise<AddByDoiResponse> {
    const response = await axiosInstance.post(
      '/publications/add-by-doi',
      institutionId ? { dois, institution_id: institutionId } : { dois },
      { timeout: 300_000 },
    );
    return response.data;
  },

  /** Catálogo de instituciones. GET /catalogs/institutions */
  async listInstitutions(params?: { search?: string; page_size?: number }): Promise<Institution[]> {
    const response = await axiosInstance.get('/catalogs/institutions', {
      params: { page_size: 500, ...params },
    });
    return response.data?.items ?? response.data ?? [];
  },

  async getActionQueue(params?: { limit?: number }) {
    const response = await axiosInstance.get('/external-records/action-queue', { params });
    return response.data;
  },

  async getManualReview(params?: { limit?: number }) {
    const response = await axiosInstance.get('/external-records/manual-review', { params });
    return response.data;
  },

  async bulkResolve(body: {
    action: 'link_suggested' | 'reject_all' | 'reset_pending';
    min_score: number;
    source: string | null;
    dry_run: boolean;
  }) {
    const response = await axiosInstance.post('/external-records/bulk-resolve', body);
    return response.data;
  },

  async resolveExternalRecord(
    sourceName: string,
    recordId: number,
    body: { action: 'link' | 'reject' | 'reset_pending'; canonical_id?: number }
  ) {
    const response = await axiosInstance.patch(`/external-records/${sourceName}/${recordId}/resolve`, body);
    return response.data;
  },

  async getExternalRecordStatusSummary() {
    const response = await axiosInstance.get('/external-records/status-summary');
    return response.data;
  },

  // ── Data Quality ────────────────────────────────────────────────────────────

  async updatePublicationEstadoStr(pubId: number, estado: string) {
    const response = await axiosInstance.patch(`/publications/${pubId}/estado`, { estado });
    return response.data;
  },

  async getDQDuplicates(params?: {
    min_similarity?: number;
    page?: number;
    page_size?: number;
    publication_type?: string;
    year_from?: number;
    year_to?: number;
  }) {
    const response = await axiosInstance.get('/publications/duplicates', { params });
    return response.data;
  },

  async mergePublicationsV2(
    keepId: number,
    removeId: number,
    fieldOverrides?: Record<string, unknown>
  ) {
    const response = await axiosInstance.post('/publications/merge', {
      publication_id_keep: keepId,
      publication_id_remove: removeId,
      field_overrides: fieldOverrides ?? {},
    });
    return response.data;
  },

  async autoMergeDuplicates(params: { min_similarity: number; dry_run: boolean }) {
    const response = await axiosInstance.post('/publications/auto-merge-duplicates', params);
    return response.data;
  },

  async getOrphanPublications(params?: { page?: number; page_size?: number }) {
    const response = await axiosInstance.get('/publications', {
      params: { needs_review: true, ...params },
    });
    return response.data;
  },

  async enrichPublication(pubId: number) {
    const response = await axiosInstance.post(
      `/publications/${pubId}/enrich-all`,
      {},
      { timeout: 60_000 }
    );
    return response.data;
  },

  /**
   * Re-vincula registros de fuente cuyo DOI coincide exactamente con un canónico
   * pero quedaron pegados a otro. Recupera publicaciones que muestran 0 fuentes.
   * Idempotente y seguro (match por DOI exacto).
   * POST /publications/realign-sources-by-doi
   * @param dryRun true = previsualizar (no aplica) · false = aplicar (operación masiva).
   */
  async realignSourcesByDoi(dryRun: boolean): Promise<import('../types').RealignSourcesResult> {
    const response = await axiosInstance.post(
      '/publications/realign-sources-by-doi',
      { dry_run: dryRun },
      { timeout: 120_000 },
    );
    return response.data;
  },

  // ── GrupLAC (scrap_mincien — puerto 8001) ───────────────────────────────────

  async getGrupalcGrupos() {
    const response = await grupalcAxiosInstance.get('/gruplac/grupos');
    return response.data;
  },

  async getGrupalcGrupo(nroGruplac: string) {
    const response = await grupalcAxiosInstance.get(`/gruplac/grupos/${nroGruplac}`);
    return response.data;
  },

  /**
   * Conteo global de investigadores (integrantes).
   * GET /gruplac/integrantes/stats → { total, activos }
   * `activos` = integrantes con al menos un período de vinculación activo.
   */
  async getGrupalcIntegrantesStats(): Promise<{ total: number; activos: number }> {
    const response = await grupalcAxiosInstance.get('/gruplac/integrantes/stats');
    return response.data;
  },

  /**
   * Conteo de investigadores únicos con contracted=True (desde cache_grupos.json).
   * GET /gruplac/contratados/count → { contratados }
   */
  async getGrupalcContratadosCount(): Promise<{ contratados: number }> {
    const response = await grupalcAxiosInstance.get('/gruplac/contratados/count');
    return response.data;
  },

  /**
   * Conteo de contratados para un grupo específico.
   * GET /gruplac/grupos/{grupo_id}/contratados → { grupo_id, contratados }
   */
  async getGrupalcGrupoContratados(grupoId: string | number): Promise<{ grupo_id: number; contratados: number }> {
    const response = await grupalcAxiosInstance.get(`/gruplac/grupos/${grupoId}/contratados`);
    return response.data;
  },

  async getGrupalcGrupoByCod(codMinciencias: string) {
    const response = await grupalcAxiosInstance.get(`/gruplac/grupos/cod/${codMinciencias}`);
    return response.data;
  },

  /**
   * Re-scrapea un grupo desde GrupLAC y refresca sus datos en la BD.
   * Operación LENTA (30–60s) → timeout extendido a 90s.
   * PUT /gruplac/grupos/{nro_gruplac} (sin body).
   */
  async updateGrupalcGrupo(nroGruplac: string): Promise<{
    grupo_id: number;
    nombre_grupo: string;
    nro_gruplac: string;
    integrantes_totales: number;
  }> {
    const response = await grupalcAxiosInstance.put(
      `/gruplac/grupos/${nroGruplac}`,
      null,
      { timeout: 90_000 },
    );
    return response.data;
  },

  async getGrupoProduccion(codGrupo: string) {
    const response = await grupalcAxiosInstance.get(`/scienti/gruplac/${codGrupo}`);
    return response.data;
  },

  /**
   * Historial de categorías Minciencias de un integrante a lo largo de las
   * convocatorias. GET /gruplac/integrantes/{integrante_id}/historial-categorias
   * (404 si el integrante no tiene historial).
   */
  async getIntegranteHistorialCategorias(integranteId: string) {
    const response = await grupalcAxiosInstance.get(
      `/gruplac/integrantes/${integranteId}/historial-categorias`,
    );
    return response.data as import('../types').HistorialCategoriaItem[];
  },

  // ── Centros ──────────────────────────────────────────────────────────────
  // Nota: usan grupalcAxiosInstance (backend de grupos, port 8001).

  async listCentros(): Promise<Centro[]> {
    const response = await grupalcAxiosInstance.get('/centros');
    return response.data;
  },

  async getCentro(id: number): Promise<CentroDetalle> {
    const response = await grupalcAxiosInstance.get(`/centros/${id}`);
    return response.data;
  },

  /**
   * Integrantes de un centro (unión de los integrantes de sus grupos), cada uno
   * con el contexto de su grupo y su historial de categorías.
   * GET /centros/{id}/integrantes  ·  404 si el centro no existe.
   */
  async getCentroIntegrantes(
    id: number,
    signal?: AbortSignal,
  ): Promise<import('../types/gruplacAdmin').CentroIntegrante[]> {
    const response = await grupalcAxiosInstance.get(`/centros/${id}/integrantes`, { signal });
    return response.data;
  },

  async createCentro(body: CentroInput): Promise<Centro> {
    const response = await grupalcAxiosInstance.post('/centros', body);
    return response.data;
  },

  async updateCentro(id: number, body: CentroInput): Promise<Centro> {
    const response = await grupalcAxiosInstance.put(`/centros/${id}`, body);
    return response.data;
  },

  async deleteCentro(id: number): Promise<{ eliminado: boolean; id: number }> {
    const response = await grupalcAxiosInstance.delete(`/centros/${id}`);
    return response.data;
  },

  /** Asocia grupos por su id INTERNO (no nro_gruplac). */
  async asociarGruposCentro(id: number, grupoIds: number[]): Promise<AsociarGruposResult> {
    const response = await grupalcAxiosInstance.post(`/centros/${id}/grupos`, {
      grupo_ids: grupoIds,
    });
    return response.data;
  },

  async desasociarGrupoCentro(id: number, grupoId: number): Promise<{ desasociado: boolean }> {
    const response = await grupalcAxiosInstance.delete(`/centros/${id}/grupos/${grupoId}`);
    return response.data;
  },

  /**
   * Grafo de relaciones institución–grupo.
   * GET /gruplac/grafo                       (completo)
   * GET /gruplac/grafo?institucion_id={id}   (foco institución)
   * GET /gruplac/grafo?grupo_id={id}         (foco grupo)
   * Si se mandan ambos, el backend prioriza institucion_id.
   */
  async getGrupalcGrafo(
    foco?: { institucionId?: number; grupoId?: number },
    signal?: AbortSignal
  ): Promise<import('../types/grafo').GrafoResponse> {
    const params: Record<string, number> = {};
    if (foco?.institucionId != null) params.institucion_id = foco.institucionId;
    else if (foco?.grupoId != null) params.grupo_id = foco.grupoId;
    const response = await grupalcAxiosInstance.get('/gruplac/grafo', {
      params: Object.keys(params).length ? params : undefined,
      signal,
    });
    return response.data;
  },

  /**
   * Catálogo de instituciones para el buscador del grafo.
   * GET /gruplac/instituciones → [{ id, nombre, empresa, institucion, canonical_id }]
   */
  async getGrupalcInstituciones(signal?: AbortSignal) {
    const response = await grupalcAxiosInstance.get('/gruplac/instituciones', { signal });
    return response.data;
  },

  /**
   * Actualiza la clasificación de una institución (empresa / institucion / canónica).
   * PATCH /gruplac/instituciones/{id}  🔒 grupos:write  ·  404 si no existe.
   */
  async updateInstitucionClasificacion(
    id: number,
    body: import('../types/gruplacAdmin').InstitucionClasificacionInput,
  ): Promise<import('../types/gruplacAdmin').InstitucionCatalogo> {
    const response = await grupalcAxiosInstance.patch(`/gruplac/instituciones/${id}`, body);
    return response.data;
  },

  // ── Revistas ────────────────────────────────────────────────────────────────

  async getRevistaByIssn(issn: string, anio?: number) {
    const params: Record<string, string | number> = {};
    if (anio !== undefined) params.anio = anio;
    const response = await revistaAxiosInstance.get(`/revistas/${encodeURIComponent(issn)}`, { params });
    return response.data;
  },

  async searchRevistas(q: string) {
    const response = await revistaAxiosInstance.get('/revistas', { params: { q } });
    return response.data;
  },

  /**
   * Catálogo fijo de 56 QS Subject Areas (con referencias a sus Broads).
   * Backend: { qs_subject_areas: [{id, nombre, broads: [{id, nombre}, ...]}, ...] }.
   * Recomendado cachear con staleTime: Infinity.
   */
  async getQsSubjectAreas(): Promise<import('../types').QsSubject[]> {
    const response = await revistaAxiosInstance.get('/qs-subject');
    const list = (response.data as { qs_subject_areas?: unknown })?.qs_subject_areas;
    if (!Array.isArray(list)) return [];
    const out: import('../types').QsSubject[] = [];
    for (const item of list) {
      if (item && typeof item === 'object') {
        const obj = item as Record<string, unknown>;
        const broads = Array.isArray(obj.broads) ? obj.broads as import('../types').QsBroadArea[] : [];
        if (typeof obj.id === 'number' && typeof obj.nombre === 'string') {
          out.push({ id: obj.id, nombre: obj.nombre, broads });
        }
      }
    }
    return out;
  },

  /**
   * Catálogo fijo de 333 ASJC Codes (con referencias a sus QS Subjects).
   * Backend: { asjc_codes: [{asjc_code, nombre, qs_subjects: [{id, nombre}, ...]}, ...] }.
   * Recomendado cachear con staleTime: Infinity.
   */
  async getAsjcCodes(): Promise<import('../types').AsjcCode[]> {
    const response = await revistaAxiosInstance.get('/asjc');
    const list = (response.data as { asjc_codes?: unknown })?.asjc_codes;
    if (!Array.isArray(list)) return [];
    const out: import('../types').AsjcCode[] = [];
    for (const item of list) {
      if (item && typeof item === 'object') {
        const obj = item as Record<string, unknown>;
        const qs_subjects = Array.isArray(obj.qs_subjects) ? obj.qs_subjects as { id: number; nombre: string }[] : [];
        if (typeof obj.asjc_code === 'string' && typeof obj.nombre === 'string') {
          out.push({ asjc_code: obj.asjc_code, nombre: obj.nombre, qs_subjects });
        }
      }
    }
    return out;
  },

  async getTipos() {
    const response = await revistaAxiosInstance.get('/tipos');
    return response.data;
  },

  async getFrecuencias() {
    const response = await revistaAxiosInstance.get('/frecuencias');
    return response.data;
  },

  async getPaises() {
    const response = await revistaAxiosInstance.get('/paises');
    return response.data;
  },

  /**
   * Catálogo fijo de cuartiles. Backend devuelve { cuartiles: ["Q1",...,"Q4"] }.
   */
  async getCuartiles(): Promise<string[]> {
    const response = await revistaAxiosInstance.get('/cuartiles');
    if (typeof response.data === 'string') {
      throw new Error('Respuesta inesperada de /cuartiles (¿proxy de dev mal configurado?)');
    }
    const list = (response.data as { cuartiles?: unknown })?.cuartiles;
    return Array.isArray(list) ? (list as string[]) : [];
  },

  /**
   * Búsqueda incremental de editoriales (search-as-you-type).
   * - `q`: substring case-insensitive. Si vacío, devuelve las primeras `limit` alfabéticamente.
   * - `limit`: 1..100 (default 20).
   * - `signal`: AbortSignal para cancelar requests en vuelo.
   * Backend ordena: prefijo > substring > alfabético.
   */
  /**
   * Catálogo fijo de 5 QS Broad Faculty Areas.
   * Backend: { qs_broad_areas: [{id, nombre}, ...] }.
   */
  async getQsBroadAreas(): Promise<import('../types').QsBroadArea[]> {
    const response = await revistaAxiosInstance.get('/qs-broad');
    const list = (response.data as { qs_broad_areas?: unknown })?.qs_broad_areas;
    if (!Array.isArray(list)) return [];
    const out: import('../types').QsBroadArea[] = [];
    for (const item of list) {
      if (item && typeof item === 'object') {
        const obj = item as Record<string, unknown>;
        if (typeof obj.id === 'number' && typeof obj.nombre === 'string') {
          out.push({ id: obj.id, nombre: obj.nombre });
        }
      }
    }
    return out;
  },

  async getEditoriales(q?: string, limit: number = 20, signal?: AbortSignal): Promise<string[]> {
    const params: Record<string, string | number> = { limit };
    if (q && q.trim()) params.q = q.trim();
    const response = await revistaAxiosInstance.get('/editoriales', { params, signal });
    if (typeof response.data === 'string') {
      throw new Error('Respuesta inesperada de /editoriales (¿proxy de dev mal configurado?)');
    }
    const list = (response.data as { editoriales?: unknown })?.editoriales;
    return Array.isArray(list) ? (list as string[]) : [];
  },

  async getConteoPorFrecuencia(
    params: Omit<FiltroRevistasParams, 'frecuencia' | 'limit' | 'offset'>,
    signal?: AbortSignal,
  ): Promise<{ conteos: Array<{ frecuencia: string; cantidad: number }> }> {
    const { cuartil, ...rest } = params;
    const normalized: Record<string, unknown> = { ...rest };
    if (cuartil !== undefined) {
      normalized.cuartil = Array.isArray(cuartil) ? cuartil : [cuartil];
    }
    const queryParams = buildRevistaQuery(normalized);
    const response = await revistaAxiosInstance.get('/revistas/conteos-por-frecuencia', {
      params: queryParams,
      signal,
    });
    return response.data as { conteos: Array<{ frecuencia: string; cantidad: number }> };
  },

  async filtrarRevistas(params: FiltroRevistasParams) {
    const { cuartil, ...rest } = params;
    const normalized: Record<string, unknown> = { ...rest };
    if (cuartil !== undefined) {
      normalized.cuartil = Array.isArray(cuartil) ? cuartil : [cuartil];
    }
    const queryParams = buildRevistaQuery(normalized);
    const response = await revistaAxiosInstance.get('/revistas/filtrar', { params: queryParams });
    return response.data;
  },

  /**
   * Exporta revistas filtradas a Excel (.xlsx).
   * - Reutiliza `buildRevistaQuery` para serializar los filtros.
   * - El endpoint NO acepta cuartil/editorial/qs_broad/qs_subject/asjc_code —
   *   esos filtros deben omitirse en el llamador.
   * - Timeout extendido (90s) porque puede tardar con hasta 5000 filas.
   * - Devuelve el Blob; el caller se encarga del download (createObjectURL + click).
   */
  async exportarRevistasExcel(params: FiltroRevistasExcelParams): Promise<Blob> {
    const queryParams = buildRevistaQuery(params as Record<string, unknown>);
    const response = await revistaAxiosInstance.get('/revistas/filtrar/excel', {
      params: queryParams,
      responseType: 'blob',
      timeout: 90_000,
    });
    return response.data as Blob;
  },

  // ── Configuración de plataformas (admin) ────────────────────────────────────

  /**
   * Configuración efectiva de todas las plataformas. Secretos enmascarados
   * (value=null, configured=bool). GET /config — requiere admin:manage.
   */
  async getPlatformConfig(): Promise<PlatformConfigResponse> {
    const response = await axiosInstance.get('/config');
    return response.data;
  },

  /**
   * Actualiza una sección. `value=null` resetea al default; secreto vacío = no
   * cambia. PUT /config/{section} — requiere admin:manage.
   */
  async updatePlatformConfig(
    section: string,
    values: Record<string, unknown>,
  ): Promise<PlatformConfigSection> {
    const response = await axiosInstance.put(`/config/${section}`, values);
    return response.data;
  },

  // ── Estado de jobs en background ────────────────────────────────────────────

  /**
   * Historial de jobs en background (reconciliación / sync / enrich) con su
   * estado y errores. GET /pipeline/jobs — requiere pipeline:run.
   */
  async getJobRuns(params?: { job_type?: string; limit?: number }): Promise<JobRun[]> {
    const response = await axiosInstance.get('/pipeline/jobs', { params });
    return response.data;
  },

  // ── Institucionalidad por autoría + exclusiones ─────────────────────────────

  /** Sube el Excel de contratados (reemplaza la base). POST /institutionality/personnel */
  async uploadInstitutionalPersonnel(file: File): Promise<{ personnel_loaded: number }> {
    const form = new FormData();
    form.append('file', file);
    const response = await axiosInstance.post('/institutionality/personnel', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  /** Cuántos contratados hay cargados. GET /institutionality/personnel/count */
  async getInstitutionalPersonnelCount(): Promise<{ count: number }> {
    const response = await axiosInstance.get('/institutionality/personnel/count');
    return response.data;
  },

  /**
   * Sincroniza los contratados desde gruplac-scrap (con ORCID) — habilita el
   * match por ORCID exacto. POST /institutionality/personnel/sync-gruplac
   */
  async syncInstitutionalPersonnelGruplac(): Promise<{ personnel_loaded: number; with_orcid: number }> {
    const response = await axiosInstance.post('/institutionality/personnel/sync-gruplac');
    return response.data;
  },

  /** Corre el índice y persiste scores (queda como job). POST /institutionality/analyze */
  async analyzeInstitutionality(): Promise<AnalyzeSummary> {
    const response = await axiosInstance.post('/institutionality/analyze');
    return response.data;
  },

  /** Resultados del índice con estado actual. GET /institutionality/results */
  async getInstitutionalityResults(params?: {
    page?: number; page_size?: number; max_score?: number; clasificacion?: string;
  }): Promise<{ items: InstitutionalityResult[]; total: number }> {
    const response = await axiosInstance.get('/institutionality/results', { params });
    return response.data;
  },

  /** Exporta los resultados del índice a Excel (.xlsx). GET /institutionality/results/export */
  async exportInstitutionalityResults(params?: {
    max_score?: number; clasificacion?: string; reviewed?: boolean; excluded?: boolean; reason?: string;
  }): Promise<Blob> {
    const response = await axiosInstance.get('/institutionality/results/export', {
      params,
      responseType: 'blob',
      timeout: 90_000,
    });
    return response.data as Blob;
  },

  /** Marcar/desmarcar revisada en la cola. POST /institutionality/results/{id}/reviewed */
  async setInstitutionalityReviewed(pubId: number, value: boolean): Promise<unknown> {
    const response = await axiosInstance.post(`/institutionality/results/${pubId}/reviewed`, { value });
    return response.data;
  },

  /** Excluir (no institucional): oculta + blacklist. POST /publications/{id}/exclude */
  async excludePublication(pubId: number, reason?: string): Promise<unknown> {
    const response = await axiosInstance.post(`/publications/${pubId}/exclude`, { reason });
    return response.data;
  },

  /**
   * Excluir por id y/o DOI. POST /publications/exclude
   * Para cuando NO se tiene el id interno (el curador llega con un DOI de un
   * reporte). Con el id a mano, `excludePublication` sigue siendo el camino.
   * El DOI lo normaliza el servidor: se envía tal cual lo pegó el usuario.
   */
  async excludePublicationByRef(body: ExcludePublicationRef): Promise<ExcludePublicationResult> {
    const response = await axiosInstance.post('/publications/exclude', body);
    return response.data;
  },

  /** Revertir exclusión. POST /publications/{id}/include */
  async includePublication(pubId: number): Promise<unknown> {
    const response = await axiosInstance.post(`/publications/${pubId}/include`);
    return response.data;
  },

  /** Blacklist de exclusiones. GET /publications/exclusions */
  async getExclusions(params?: { page?: number; page_size?: number }): Promise<{ items: ExclusionEntry[]; total: number }> {
    const response = await axiosInstance.get('/publications/exclusions', { params });
    return response.data;
  },

  // ── Bitácora / Audit Trail ──────────────────────────────────────────────────

  /**
   * Consulta la bitácora del sistema (solo lectura). GET /audit — requiere audit:read.
   * Params vacíos/undefined se omiten (axios ya los descarta). Paginación server-side
   * con limit/offset; la respuesta trae `total` para calcular las páginas.
   */
  async getAudit(
    params?: import('../types/audit').AuditParams,
    signal?: AbortSignal,
  ): Promise<import('../types/audit').AuditResponse> {
    const response = await axiosInstance.get('/audit', { params, signal });
    return response.data;
  },
};

export default api;
