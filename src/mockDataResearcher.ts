import type {
  ResearcherProfile,
  Publication,
  ResearchProject,
  WorkExperience,
  Certification,
  Researcher,
  ODS,
} from './types';

/**
 * EJEMPLO: Datos de Prueba para el Perfil del Investigador
 * Este archivo muestra cómo estructurar datos para que coincidan con los tipos esperados
 * Úsalo para testing antes de conectar a la API
 */

export const mockResearcherPublications: Publication[] = [
  {
    id: '1',
    title: 'Advanced Machine Learning Techniques for Data Analysis',
    year: 2025,
    type: 'journal',
    journal: 'IEEE Transactions on Machine Learning',
    doi: '10.1109/TML.2025.001',
    url: 'https://example.com/pub1',
    status: 'published',
  },
  {
    id: '2',
    title: 'Sustainable Development through Technology Innovation',
    year: 2024,
    type: 'conference',
    journal: 'International Conference on Sustainable Innovation',
    doi: '10.1145/ICSI.2024.045',
    url: 'https://example.com/pub2',
    status: 'published',
  },
  {
    id: '3',
    title: 'Blockchain Applications in Research Networks',
    year: 2025,
    type: 'article',
    journal: 'Journal of Digital Research',
    status: 'in_press',
  },
];

export const mockResearcherProjects: ResearchProject[] = [
  {
    id: '1',
    title: 'AI-driven Climate Change Modeling',
    startDate: '2023-01-15',
    endDate: '2025-12-31',
    budget: 500000,
    role: 'principal',
    status: 'active',
    odsRelated: [13, 15],
  },
  {
    id: '2',
    title: 'Data Science for Healthcare Systems',
    startDate: '2022-06-01',
    endDate: '2024-05-31',
    budget: 350000,
    role: 'principal',
    status: 'completed',
    odsRelated: [3, 9],
  },
  {
    id: '3',
    title: 'Smart Cities Infrastructure',
    startDate: '2024-01-01',
    budget: 750000,
    role: 'co-researcher',
    status: 'active',
    odsRelated: [9, 11],
  },
];

export const mockResearcherExperience: WorkExperience[] = [
  {
    id: '1',
    position: 'Senior Research Scientist',
    institution: 'Universidad Simón Bolívar',
    startDate: '2020-03-01',
    current: true,
    description: 'Leading AI research initiatives and mentoring junior researchers',
  },
  {
    id: '2',
    position: 'Postdoctoral Fellow',
    institution: 'Stanford University',
    startDate: '2018-09-01',
    endDate: '2020-02-28',
    description: 'Research in machine learning and computational biology',
  },
  {
    id: '3',
    position: 'PhD Research Assistant',
    institution: 'MIT',
    startDate: '2014-08-01',
    endDate: '2018-05-31',
    description: 'Doctoral research in distributed systems and data science',
  },
];

export const mockResearcherCertifications: Certification[] = [
  {
    id: '1',
    title: 'Advanced Machine Learning Specialization',
    issuer: 'Coursera by Stanford University',
    issueDate: '2024-06-15',
    credentialUrl: 'https://example.com/cert1',
  },
  {
    id: '2',
    title: 'Data Science Professional Certificate',
    issuer: 'IBM Professional Learning',
    issueDate: '2023-09-20',
    credentialUrl: 'https://example.com/cert2',
  },
  {
    id: '3',
    title: 'Cloud Architecture Certification',
    issuer: 'AWS Academy',
    issueDate: '2022-11-10',
    expiryDate: '2026-11-10',
    credentialUrl: 'https://example.com/cert3',
  },
];

export const mockCollaborators: Researcher[] = [
  {
    id: '1',
    name: 'Dr. María González',
    specialty: 'Data Science',
    hIndex: 18,
    profileImage: undefined,
  },
  {
    id: '2',
    name: 'Dr. Juan Pérez',
    specialty: 'Machine Learning',
    hIndex: 15,
    profileImage: undefined,
  },
  {
    id: '3',
    name: 'Dra. Ana López',
    specialty: 'Bioinformatics',
    hIndex: 22,
    profileImage: undefined,
  },
  {
    id: '4',
    name: 'Dr. Carlos Ruiz',
    specialty: 'Computer Science',
    hIndex: 12,
    profileImage: undefined,
  },
];

export const mockResearcherODS: ODS[] = [
  {
    id: '1',
    code: 3,
    title: 'Salud y Bienestar',
    icon: 'health_and_safety',
    color: '#4C9F38',
    description: 'Garantizar una vida sana y promover el bienestar para todos',
  },
  {
    id: '2',
    code: 9,
    title: 'Industria, Innovación e Infraestructura',
    icon: 'construction',
    color: '#DD1C3B',
    description: 'Construir infraestructuras resilientes',
  },
  {
    id: '3',
    code: 11,
    title: 'Ciudades y Comunidades Sostenibles',
    icon: 'location_city',
    color: '#FD6925',
    description: 'Lograr que las ciudades sean más inclusivas',
  },
  {
    id: '4',
    code: 13,
    title: 'Acción por el Clima',
    icon: 'cloud',
    color: '#407D52',
    description: 'Adoptar medidas urgentes para combatir el cambio climático',
  },
  {
    id: '5',
    code: 15,
    title: 'Vida de Ecosistemas Terrestres',
    icon: 'eco',
    color: '#6CA850',
    description: 'Proteger, restaurar y promover el uso sostenible',
  },
];

export const mockResearcherProfile: ResearcherProfile = {
  id: '1',
  name: 'Dr. Carlos Eduardo Martínez',
  email: 'carlos.martinez@usb.ve',
  phone: '+58 414 1234567',
  bio: 'Investigador apasionado por la inteligencia artificial y sus aplicaciones en sistemas sostenibles. Con más de 12 años de experiencia en investigación, he liderado múltiples proyectos de impacto social y he contribuido al avance de la ciencia a través de publicaciones en revistas de alto impacto.',
  profileImage: undefined,
  specialty: 'Inteligencia Artificial y Ciencia de Datos',
  hIndex: 25,
  citationCount: 1250,
  documents: 47,
  groupId: '1',
  groupName: 'Grupo de Investigación en Sistemas Inteligentes',
  publications: mockResearcherPublications,
  projects: mockResearcherProjects,
  experience: mockResearcherExperience,
  certifications: mockResearcherCertifications,
  collaborators: mockCollaborators,
  odsContributions: mockResearcherODS,
  socialLinks: {
    orcid: 'https://orcid.org/0000-0001-2345-6789',
    googleScholar: 'https://scholar.google.com/citations?user=example',
    researchGate: 'https://www.researchgate.net/profile/Example',
    linkedin: 'https://linkedin.com/in/carlos-martinez',
  },
};

/**
 * Combined data export for ResearcherProfile component
 */
export const mockDataResearcher = {
  researcher: mockResearcherProfile,
  publications: mockResearcherPublications,
  projects: mockResearcherProjects,
  experience: mockResearcherExperience,
  certifications: mockResearcherCertifications,
  collaborators: mockCollaborators,
  odsContributions: mockResearcherODS,
};

/**
 * GUÍA DE USO:
 *
 * 1. Para usar estos datos en tu componente ResearcherProfile:
 *    import { mockDataResearcher } from './mockDataResearcher';
 *    setProfile(mockDataResearcher.researcher);
 *    setPublications(mockDataResearcher.publications);
 *    // ... etc para cada propiedad
 *
 * 2. Cuando conectes a la API real, reemplaza la lógica en
 *    fetchResearcherProfile() del hook useResearcherProfile.ts
 *    con llamadas reales a tu backend
 *
 * 3. Los datos están completamente separados de los componentes,
 *    facilitando tests unitarios y cambios futuros
 */
