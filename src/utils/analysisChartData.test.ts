import { describe, it, expect } from 'vitest';
import { buildAnalysisChartData } from './analysisChartData';
import type { ScopusAnalysisResponse } from '../types';

// Respuesta mínima viable para ejercitar las transformaciones.
const base = (over: Partial<ScopusAnalysisResponse> = {}): ScopusAnalysisResponse =>
  ({
    success: true,
    message: '',
    query_used: '',
    total_publications: 0,
    total_citations: 0,
    statistics: {} as ScopusAnalysisResponse['statistics'],
    publications_by_year: [],
    citations_by_year: [],
    publications_detail: [],
    top_cited_publications: [],
    publication_types_distribution: {},
    journals_distribution: {},
    generated_at: '',
    ...over,
  }) as ScopusAnalysisResponse;

describe('buildAnalysisChartData', () => {
  it('devuelve null cuando no hay datos', () => {
    expect(buildAnalysisChartData(null)).toBeNull();
  });

  it('calcula porcentaje de tipos de publicación', () => {
    const r = buildAnalysisChartData(
      base({ total_publications: 4, publication_types_distribution: { Article: 3, Review: 1 } }),
    );
    expect(r?.publicationTypes).toEqual([
      { type: 'Article', count: 3, percentage: 75 },
      { type: 'Review', count: 1, percentage: 25 },
    ]);
  });

  it('porcentaje 0 cuando total_publications es 0 (sin división por cero)', () => {
    const r = buildAnalysisChartData(
      base({ total_publications: 0, publication_types_distribution: { Article: 2 } }),
    );
    expect(r?.publicationTypes[0].percentage).toBe(0);
  });

  it('agrega citaciones por journal desde publications_detail', () => {
    const r = buildAnalysisChartData(
      base({
        journals_distribution: { 'Nature': 2 },
        publications_detail: [
          { source_journal: 'Nature Physics', citations: 10 },
          { source_journal: 'Nature', citations: 5 },
          { source_journal: 'Science', citations: 99 },
        ] as ScopusAnalysisResponse['publications_detail'],
      }),
    );
    expect(r?.journals).toEqual([
      { journal: 'Nature', publications: 2, citations: 15, h_index: undefined },
    ]);
  });

  it('mapea la serie publicaciones/citaciones por año', () => {
    const r = buildAnalysisChartData(
      base({
        publications_by_year: [
          { year: 2020, count: 3, percentage: 0, citations: 12, avg_citations_per_publication: 4 },
        ],
      }),
    );
    expect(r?.publicationsAndCitations).toEqual([
      { year: 2020, publications: 3, citations: 12, cpp: 4 },
    ]);
  });

  it('tolera distribuciones vacías', () => {
    const r = buildAnalysisChartData(base());
    expect(r).toEqual({ publicationTypes: [], journals: [], publicationsAndCitations: [] });
  });
});
