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
}

// Researcher Types
export interface Researcher {
  id: string;
  name: string;
  specialty: string;
  hIndex: number;
  profileImage?: string;
}

// KPI Types
export interface KPIMetric {
  id: string;
  label: string;
  value: number;
  icon: string;
  period?: string;
  trend?: number;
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

// Extended Researcher Profile Types
export interface Publication {
  id: string;
  title: string;
  year: number;
  type: 'journal' | 'conference' | 'book' | 'article';
  journal?: string;
  doi?: string;
  url?: string;
  status: 'published' | 'pending' | 'in_press';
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
  isInstitutional: boolean;
  publicationCount: number;
  createdAt: string;
  updatedAt: string;
  // Optional fields (for future expansion)
  email?: string;
  phone?: string;
  bio?: string;
  profileImage?: string;
  specialty?: string;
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
