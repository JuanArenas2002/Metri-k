

/**
 * API Service Configuration
 * Centralized API client for all backend requests using Axios
 */

import axios, { AxiosInstance } from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL as string;
const API_TIMEOUT = parseInt(import.meta.env.VITE_API_TIMEOUT as string);

/**
 * Axios instance with default configuration
 */
const axiosInstance: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: API_TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Response interceptor for error handling
 */
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      // Server responded with error status
      throw new Error(`API Error: ${error.response.status} ${error.response.statusText || error.message}`);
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
const grupalcAxiosInstance: AxiosInstance = axios.create({
  baseURL: 'http://localhost:8001',
  timeout: API_TIMEOUT,
  headers: { 'Content-Type': 'application/json' },
});

grupalcAxiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      throw new Error(`API Error: ${error.response.status} ${error.response.statusText || error.message}`);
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

revistaAxiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      throw new Error(`API Error: ${error.response.status} ${error.response.statusText || error.message}`);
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
  async getPublicationById(id: string | number) {
    const response = await axiosInstance.get(`/publications/${id}`);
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

  /**
   * Detect duplicate canonical publication pairs using fuzzy matching
   */
  async getPublicationDuplicates(params?: {
    min_similarity?: number;
    year?: number;
    publication_type?: string;
    limit?: number;
  }) {
    const response = await axiosInstance.get('/publications/duplicates', { params });
    return response.data;
  },

  /**
   * Merge two canonical publications. keep_id absorbs merge_id.
   */
  async mergePublications(keepId: number, mergeId: number) {
    const response = await axiosInstance.post('/publications/merge', {
      keep_id: keepId,
      merge_id: mergeId,
    });
    return response.data;
  },

  /**
   * Get author IDs coverage statistics
   * Returns counts of authors with each external identifier
   */
  async getAuthorIdsCoverage() {
    const response = await axiosInstance.get('/authors/ids-coverage');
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

  // ── GrupLAC (scrap_mincien — puerto 8001) ───────────────────────────────────

  async getGrupalcGrupos() {
    const response = await grupalcAxiosInstance.get('/gruplac/grupos');
    return response.data;
  },

  async getGrupalcGrupo(nroGruplac: string) {
    const response = await grupalcAxiosInstance.get(`/gruplac/grupos/${nroGruplac}`);
    return response.data;
  },

  async getGrupalcGrupoByCod(codMinciencias: string) {
    const response = await grupalcAxiosInstance.get(`/gruplac/grupos/cod/${codMinciencias}`);
    return response.data;
  },

  async getGrupoProduccion(codGrupo: string) {
    const response = await grupalcAxiosInstance.get(`/scienti/gruplac/${codGrupo}`);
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

  async getAreas() {
    const response = await revistaAxiosInstance.get('/areas');
    return response.data;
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

  async filtrarRevistas(params: Record<string, string | number | boolean>) {
    const response = await revistaAxiosInstance.get('/revistas/filtrar', { params });
    return response.data;
  },
};

export default api;
