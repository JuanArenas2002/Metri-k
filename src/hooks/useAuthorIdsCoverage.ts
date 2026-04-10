import { useMemo } from 'react';
import { type Author } from './useResearchers';

export interface CoverageMetric {
  platform: string;
  key: keyof Pick<Author, 'orcid' | 'scopus_id' | 'wos_id' | 'cvlac_id' | 'openalex_id' | 'google_scholar_id'>;
  count: number;
  percentage: number;
  color: string;
  authors: Author[];
}

export interface CoverageStats {
  metrics: CoverageMetric[];
  totalAuthors: number;
  fullyCovered: number;
  avgCoverage: number;
  partialCoverage: number;
}

/**
 * Hook para calcular estadísticas de cobertura de identificadores
 * Lógica separada y reutilizable
 */
export const useAuthorIdsCoverage = (authors: Author[]): CoverageStats => {
  return useMemo(() => {
    if (!authors.length) {
      return {
        metrics: [],
        totalAuthors: 0,
        fullyCovered: 0,
        avgCoverage: 0,
        partialCoverage: 0,
      };
    }

    const totalAuthors = authors.length;

    // Get authors with each identifier
    const orcidAuthors = authors.filter((a) => a.orcid);
    const scopusAuthors = authors.filter((a) => a.scopus_id);
    const wosAuthors = authors.filter((a) => a.wos_id);
    const cvlacAuthors = authors.filter((a) => a.cvlac_id);
    const openalexAuthors = authors.filter((a) => a.openalex_id);
    const googleScholarAuthors = authors.filter((a) => a.google_scholar_id);

    // Count authors with all identifiers
    const fullyCovered = authors.filter(
      (a) =>
        a.orcid &&
        a.scopus_id &&
        a.wos_id &&
        a.cvlac_id &&
        a.openalex_id &&
        a.google_scholar_id
    ).length;

    const platformData = [
      {
        platform: 'ORCID',
        key: 'orcid' as const,
        authors: orcidAuthors,
        color: '#10b981',
      },
      {
        platform: 'Scopus',
        key: 'scopus_id' as const,
        authors: scopusAuthors,
        color: '#f59e0b',
      },
      {
        platform: 'Web of Science',
        key: 'wos_id' as const,
        authors: wosAuthors,
        color: '#14b8a6',
      },
      {
        platform: 'CvLAC',
        key: 'cvlac_id' as const,
        authors: cvlacAuthors,
        color: '#8b5cf6',
      },
      {
        platform: 'OpenAlex',
        key: 'openalex_id' as const,
        authors: openalexAuthors,
        color: '#6b7280',
      },
      {
        platform: 'Google Scholar',
        key: 'google_scholar_id' as const,
        authors: googleScholarAuthors,
        color: '#3b82f6',
      },
    ];

    const metrics: CoverageMetric[] = platformData
      .map((p) => ({
        platform: p.platform,
        key: p.key,
        count: p.authors.length,
        percentage: Math.round((p.authors.length / totalAuthors) * 100),
        color: p.color,
        authors: p.authors,
      }))
      .sort((a, b) => b.percentage - a.percentage);

    const avgCoverage = Math.round(
      metrics.reduce((sum, m) => sum + m.percentage, 0) / metrics.length
    );

    const partialCoverage = totalAuthors - fullyCovered;

    return {
      metrics,
      totalAuthors,
      fullyCovered,
      avgCoverage,
      partialCoverage,
    };
  }, [authors]);
};
