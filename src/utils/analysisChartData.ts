import type { ScopusAnalysisResponse } from '../types';

/** Modelo de visualización derivado de la respuesta de análisis Scopus. */
export interface AnalysisChartData {
  publicationTypes: { type: string; count: number; percentage: number }[];
  journals: { journal: string; publications: number; citations: number; h_index: undefined }[];
  publicationsAndCitations: { year: number; publications: number; citations: number; cpp: number }[];
}

/**
 * Transforma la respuesta cruda de Scopus en el modelo que consumen los charts.
 * Función pura (sin React) → testeable y reutilizable de forma aislada.
 */
export function buildAnalysisChartData(
  analysisData: ScopusAnalysisResponse | null,
): AnalysisChartData | null {
  if (!analysisData) return null;

  const publicationTypes = Object.entries(analysisData.publication_types_distribution || {}).map(
    ([type, count]) => ({
      type,
      count,
      percentage:
        analysisData.total_publications > 0
          ? (count / analysisData.total_publications) * 100
          : 0,
    }),
  );

  const journals = Object.entries(analysisData.journals_distribution || {}).map(
    ([journal, publications]) => {
      const citations =
        analysisData.publications_detail
          ?.filter((pub) => pub.source_journal?.includes(journal))
          .reduce((sum, pub) => sum + (pub.citations || 0), 0) || 0;
      return { journal, publications, citations, h_index: undefined };
    },
  );

  const publicationsAndCitations =
    analysisData.publications_by_year?.map((pubYear) => ({
      year: pubYear.year,
      publications: pubYear.count,
      citations: pubYear.citations,
      cpp: pubYear.avg_citations_per_publication,
    })) || [];

  return { publicationTypes, journals, publicationsAndCitations };
}
