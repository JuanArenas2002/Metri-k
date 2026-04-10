import { useState, useCallback, useEffect } from 'react';
import { api } from '../services/api';
import type {
  ResearcherProfile,
  Publication,
  ResearchProject,
  WorkExperience,
  Certification,
  Researcher,
  ODS,
  ProductionMetrics,
} from '../types';

/**
 * useResearcherProfile Hook
 * Manages researcher profile state and data fetching
 * Integrated with API endpoints
 */
export const useResearcherProfile = (researcherId?: string) => {
  const [profile, setProfile] = useState<ResearcherProfile | undefined>();
  const [publications, setPublications] = useState<Publication[]>([]);
  const [totalPublications, setTotalPublications] = useState<number>(0);
  const [productionMetrics, setProductionMetrics] = useState<ProductionMetrics | undefined>();
  const [projects, setProjects] = useState<ResearchProject[]>([]);
  const [experience, setExperience] = useState<WorkExperience[]>([]);
  const [certifications, setCertifications] = useState<Certification[]>([]);
  const [collaborators, setCollaborators] = useState<Researcher[]>([]);
  const [odsContributions, setOdsContributions] = useState<ODS[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch researcher profile by ID
  const fetchResearcherProfile = useCallback(async (researcherId: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await api.getAuthorById(researcherId);

      const mappedProfile: ResearcherProfile = {
        id: data.id,
        name: data.name,
        normalizedName: data.normalized_name,
        orcid: data.orcid,
        openalexId: data.openalex_id,
        scopusId: data.scopus_id,
        wosId: data.wos_id,
        cvlacId: data.cvlac_id,
        googleScholarId: data.google_scholar_id ?? null,
        cedula: data.cedula ?? null,
        isInstitutional: data.is_institutional,
        publicationCount: data.pub_count,
        createdAt: data.created_at,
        updatedAt: data.updated_at,
        // Optional fields from API
        email: data.email,
        phone: data.phone,
        bio: data.bio,
        profileImage: data.profile_image,
        specialty: data.specialty,
        institution: data.institution,
        degree: data.degree,
        researchCategory: data.research_category,
        researchLines: data.research_lines,
        hIndex: data.h_index,
        citationCount: data.citation_count,
        documents: data.documents,
        groupId: data.group_id,
        groupName: data.group_name,
      };

      setProfile(mappedProfile);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch researcher profile');
      console.error('Error fetching researcher profile:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Fetch publications from /authors/{id}/productions
  const fetchPublications = useCallback(async (researcherId: string, params?: { skip?: number; limit?: number }) => {
    try {
      const data = await api.getAuthorProductions(researcherId, params);

      // Handle multiple response formats (array, paginated, results key)
      let items: Publication[] = [];
      let total = 0;

      if (Array.isArray(data)) {
        items = data;
        total = data.length;
      } else if (data?.data && Array.isArray(data.data)) {
        items = data.data;
        total = data.total ?? data.data.length;
      } else if (data?.results && Array.isArray(data.results)) {
        items = data.results;
        total = data.count ?? data.results.length;
      }

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const mapped: Publication[] = items.map((item: any) => ({
        id: String(item.id),
        title: String(item.title ?? ''),
        year: Number(item.year ?? item.publication_year ?? 0),
        type: String(item.type ?? item.production_type ?? 'article'),
        subtype: item.subtype ? String(item.subtype) : undefined,
        journal: item.journal ? String(item.journal) : undefined,
        doi: item.doi ? String(item.doi) : undefined,
        url: item.url ? String(item.url) : undefined,
        status: String(item.status ?? 'pending'),
      }));

      setPublications(mapped);
      setTotalPublications(total);
    } catch (err) {
      console.error('Error fetching publications:', err);
      setPublications([]);
    }
  }, []);

  // Fetch production metrics from /authors/{id}/metrics
  const fetchProductionMetrics = useCallback(async (researcherId: string) => {
    try {
      const data = await api.getAuthorMetrics(researcherId);
      const metrics: ProductionMetrics = {
        gnc: data.gnc ?? data.nuevo_conocimiento ?? 0,
        dti: data.dti ?? data.desarrollo_tecnologico ?? 0,
        asc: data.asc ?? data.apropiacion ?? 0,
        frh: data.frh ?? data.formacion ?? 0,
        projects: data.projects ?? data.proyectos ?? 0,
      };
      setProductionMetrics(metrics);
    } catch (err) {
      console.error('Error fetching production metrics:', err);
    }
  }, []);

  // Fetch projects (TODO: Endpoint needed)
  const fetchProjects = useCallback(async (researcherId: string) => {
    try {
      console.log('Ready to fetch projects for author:', researcherId);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch projects');
    }
  }, []);

  // Fetch work experience (TODO: Endpoint needed)
  const fetchExperience = useCallback(async (researcherId: string) => {
    try {
      console.log('Ready to fetch experience for author:', researcherId);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch experience');
    }
  }, []);

  // Fetch certifications (TODO: Endpoint needed)
  const fetchCertifications = useCallback(async (researcherId: string) => {
    try {
      console.log('Ready to fetch certifications for author:', researcherId);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch certifications');
    }
  }, []);

  // Fetch collaborators (TODO: Endpoint needed)
  const fetchCollaborators = useCallback(async (researcherId: string) => {
    try {
      console.log('Ready to fetch collaborators for author:', researcherId);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch collaborators');
    }
  }, []);

  // Fetch ODS contributions (TODO: Endpoint needed)
  const fetchOdsContributions = useCallback(async (researcherId: string) => {
    try {
      console.log('Ready to fetch ODS contributions for author:', researcherId);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch ODS contributions');
    }
  }, []);

  // Fetch all researcher data
  const fetchFullProfile = useCallback(async (researcherId: string) => {
    setIsLoading(true);
    try {
      await Promise.all([
        fetchResearcherProfile(researcherId),
        fetchPublications(researcherId),
        fetchProductionMetrics(researcherId),
        fetchProjects(researcherId),
        fetchExperience(researcherId),
        fetchCertifications(researcherId),
        fetchCollaborators(researcherId),
        fetchOdsContributions(researcherId),
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch full profile');
    } finally {
      setIsLoading(false);
    }
  }, [
    fetchResearcherProfile,
    fetchPublications,
    fetchProductionMetrics,
    fetchProjects,
    fetchExperience,
    fetchCertifications,
    fetchCollaborators,
    fetchOdsContributions,
  ]);

  // Auto-fetch when researcherId changes
  useEffect(() => {
    if (researcherId) {
      fetchFullProfile(researcherId);
    }
  }, [researcherId, fetchFullProfile]);

  return {
    profile,
    publications,
    totalPublications,
    productionMetrics,
    projects,
    experience,
    certifications,
    collaborators,
    odsContributions,
    isLoading,
    error,
    setProfile,
    setPublications,
    setProjects,
    setExperience,
    setCertifications,
    setCollaborators,
    setOdsContributions,
    fetchResearcherProfile,
    fetchPublications,
    fetchProductionMetrics,
    fetchProjects,
    fetchExperience,
    fetchCertifications,
    fetchCollaborators,
    fetchOdsContributions,
    fetchFullProfile,
  };
};

export default useResearcherProfile;
