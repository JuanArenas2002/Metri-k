import { useState, useCallback, useEffect } from 'react';
import { api } from '../services/api';
import type { 
  ResearcherProfile, 
  Publication, 
  ResearchProject, 
  WorkExperience, 
  Certification, 
  Researcher,
  ODS 
} from '../types';

/**
 * useResearcherProfile Hook
 * Manages researcher profile state and data fetching
 * Integrated with API endpoints
 */
export const useResearcherProfile = (researcherId?: string) => {
  const [profile, setProfile] = useState<ResearcherProfile | undefined>();
  const [publications, setPublications] = useState<Publication[]>([]);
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
      
      // Map API response to ResearcherProfile type
      const mappedProfile: ResearcherProfile = {
        id: data.id,
        name: data.name,
        normalizedName: data.normalized_name,
        orcid: data.orcid,
        openalexId: data.openalex_id,
        scopusId: data.scopus_id,
        wosId: data.wos_id,
        cvlacId: data.cvlac_id,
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

  // Fetch publications (TODO: Endpoint needed)
  const fetchPublications = useCallback(async (researcherId: string) => {
    try {
      // TODO: Replace with actual API endpoint
      // const data = await api.getAuthorPublications(researcherId);
      // setPublications(data);
      console.log('Ready to fetch publications for author:', researcherId);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch publications');
    }
  }, []);

  // Fetch projects (TODO: Endpoint needed)
  const fetchProjects = useCallback(async (researcherId: string) => {
    try {
      // TODO: Replace with actual API endpoint
      // const data = await api.getAuthorProjects(researcherId);
      // setProjects(data);
      console.log('Ready to fetch projects for author:', researcherId);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch projects');
    }
  }, []);

  // Fetch work experience (TODO: Endpoint needed)
  const fetchExperience = useCallback(async (researcherId: string) => {
    try {
      // TODO: Replace with actual API endpoint
      // const data = await api.getAuthorExperience(researcherId);
      // setExperience(data);
      console.log('Ready to fetch experience for author:', researcherId);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch experience');
    }
  }, []);

  // Fetch certifications (TODO: Endpoint needed)
  const fetchCertifications = useCallback(async (researcherId: string) => {
    try {
      // TODO: Replace with actual API endpoint
      // const data = await api.getAuthorCertifications(researcherId);
      // setCertifications(data);
      console.log('Ready to fetch certifications for author:', researcherId);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch certifications');
    }
  }, []);

  // Fetch collaborators (TODO: Endpoint needed)
  const fetchCollaborators = useCallback(async (researcherId: string) => {
    try {
      // TODO: Replace with actual API endpoint
      // const data = await api.getAuthorCollaborators(researcherId);
      // setCollaborators(data);
      console.log('Ready to fetch collaborators for author:', researcherId);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch collaborators');
    }
  }, []);

  // Fetch ODS contributions (TODO: Endpoint needed)
  const fetchOdsContributions = useCallback(async (researcherId: string) => {
    try {
      // TODO: Replace with actual API endpoint
      // const data = await api.getAuthorODS(researcherId);
      // setOdsContributions(data);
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
    fetchProjects,
    fetchExperience,
    fetchCertifications,
    fetchCollaborators,
    fetchOdsContributions,
    fetchFullProfile,
  };
};

export default useResearcherProfile;
