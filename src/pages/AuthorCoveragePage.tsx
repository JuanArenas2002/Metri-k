import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Card,
  Spinner,
  EmptyState,
  Button,
  ToggleGroup,
  ToggleGroupItem,
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@juanarenas31/metrik-ui';
import { api } from '../services/api';
import ChartDownloadButton from '../components/sections/ChartDownloadButton';
import type { IdsCoverage } from '../types/authors';

interface Row {
  key: keyof IdsCoverage;
  label: string;
  color: string;
}

const ROWS: Row[] = [
  { key: 'with_orcid', label: 'ORCID', color: '#10b981' },
  { key: 'with_scopus', label: 'Scopus', color: '#f59e0b' },
  { key: 'with_openalex', label: 'OpenAlex', color: '#64748b' },
  { key: 'with_wos', label: 'Web of Science', color: '#14b8a6' },
  { key: 'with_cvlac', label: 'CvLAC', color: '#8b5cf6' },
  { key: 'with_google_scholar', label: 'Google Scholar', color: '#3b82f6' },
  { key: 'with_cedula', label: 'Cédula', color: '#ef4444' },
];

export default function AuthorCoveragePage() {
  const [byPerson, setByPerson] = useState(true); // include_linked=true → personas
  const [data, setData] = useState<IdsCoverage | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const chartRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    api
      .getAuthorIdsCoverage({ include_linked: byPerson })
      .then((res) => { if (!cancelled) setData(res); })
      .catch((e) => { if (!cancelled) setError(e instanceof Error ? e.message : 'Error al cargar la cobertura'); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [byPerson]);

  const total = data?.total ?? 0;
  const pct = (n: number) => (total > 0 ? Math.round((n / total) * 100) : 0);
  const unit = byPerson ? 'personas' : 'registros';

  return (
    <div className="space-y-6">
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild><Link to="/procedimientos/autores">Autores</Link></BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem><BreadcrumbPage>Cobertura de IDs</BreadcrumbPage></BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 bg-gradient-to-br from-slate-600 to-slate-800 text-white shadow-md">
            <span className="material-symbols-outlined text-[18px]">shield_person</span>
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-fg">Cobertura de identificadores</h1>
            <p className="text-sm mt-0.5 text-fg-muted">
              {byPerson
                ? 'Conteo por persona (grupos de identidad colapsados).'
                : 'Conteo crudo por fila Author — vista de auditoría.'}
            </p>
          </div>
        </div>

        <ToggleGroup
          type="single"
          value={byPerson ? 'persona' : 'filas'}
          onValueChange={(v) => { if (v) setByPerson(v === 'persona'); }}
        >
          <ToggleGroupItem value="persona">Por persona</ToggleGroupItem>
          <ToggleGroupItem value="filas">Por filas</ToggleGroupItem>
        </ToggleGroup>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><Spinner size="lg" /></div>
      ) : error ? (
        <EmptyState
          icon={<span className="material-symbols-outlined text-[28px] text-danger">error</span>}
          title="No se pudo cargar" description={error}
          action={<Button variant="outline" onClick={() => setByPerson((b) => b)}>Reintentar</Button>}
        />
      ) : data ? (
        <>
          {/* stat cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <Card className="p-4">
              <p className="text-[11px] uppercase tracking-wide text-fg-subtle">Total {unit}</p>
              <p className="text-3xl font-bold tabular-nums text-fg mt-1">{total.toLocaleString()}</p>
            </Card>
            <Card className="p-4">
              <p className="text-[11px] uppercase tracking-wide text-fg-subtle">Institucionales</p>
              <p className="text-3xl font-bold tabular-nums text-fg mt-1">{data.institutional.toLocaleString()}</p>
              <p className="text-[11px] text-fg-subtle mt-0.5">{pct(data.institutional)}% del total</p>
            </Card>
            <Card className="p-4">
              <p className="text-[11px] uppercase tracking-wide text-fg-subtle">Con ORCID</p>
              <p className="text-3xl font-bold tabular-nums text-fg mt-1">{data.with_orcid.toLocaleString()}</p>
              <p className="text-[11px] text-fg-subtle mt-0.5">{pct(data.with_orcid)}% del total</p>
            </Card>
          </div>

          {/* chart */}
          <Card className="p-5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-sm font-semibold text-fg">Cobertura por plataforma</h2>
                <p className="text-[12px] text-fg-subtle mt-0.5">% de {unit} con cada identificador</p>
              </div>
              <ChartDownloadButton targetRef={chartRef} filename={`cobertura-ids-${byPerson ? 'persona' : 'filas'}`} />
            </div>

            <div ref={chartRef} className="bg-surface">
              <CoverageBarChart data={data} rows={ROWS} total={total} unit={unit} />
            </div>
          </Card>
        </>
      ) : null}
    </div>
  );
}

/* ── inline SVG horizontal bar chart (descargable como PNG) ─────────────── */

function CoverageBarChart({
  data,
  rows,
  total,
  unit,
}: {
  data: IdsCoverage;
  rows: Row[];
  total: number;
  unit: string;
}) {
  const rowH = 38;
  const gap = 10;
  const labelW = 130;
  const valueW = 70;
  const top = 8;
  const bottom = 8;
  const chartW = 760;
  const trackW = chartW - labelW - valueW;
  const height = top + bottom + rows.length * rowH + (rows.length - 1) * gap;

  const items = rows.map((r) => {
    const count = (data[r.key] as number) ?? 0;
    const pct = total > 0 ? (count / total) * 100 : 0;
    return { ...r, count, pct };
  });

  return (
    <svg
      viewBox={`0 0 ${chartW} ${height}`}
      width="100%"
      role="img"
      aria-label={`Cobertura de identificadores por plataforma (${unit})`}
      style={{ fontFamily: 'sans-serif' }}
    >
      <rect x="0" y="0" width={chartW} height={height} fill="#ffffff" />
      {items.map((it, i) => {
        const y = top + i * (rowH + gap);
        const barH = rowH - 14;
        const barY = y + 7;
        const w = Math.max((it.pct / 100) * trackW, it.count > 0 ? 3 : 0);
        return (
          <g key={String(it.key)}>
            <text x={labelW - 12} y={y + rowH / 2} textAnchor="end" dominantBaseline="middle"
              fontSize="13" fontWeight="500" fill="#334155">
              {it.label}
            </text>
            <rect x={labelW} y={barY} width={trackW} height={barH} rx="5" fill="#f1f5f9" />
            <rect x={labelW} y={barY} width={w} height={barH} rx="5" fill={it.color} />
            <text x={labelW + trackW + valueW - 8} y={y + rowH / 2} textAnchor="end" dominantBaseline="middle"
              fontSize="12" fontWeight="600" fill="#0f172a">
              {it.count.toLocaleString()} · {Math.round(it.pct)}%
            </text>
          </g>
        );
      })}
    </svg>
  );
}
