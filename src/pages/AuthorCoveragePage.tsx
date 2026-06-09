import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  LabelList,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
} from 'recharts';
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

/* ── chart de barras horizontales (recharts · SVG, descargable como PNG) ── */

interface ChartDatum {
  label: string;
  count: number;
  pct: number;
  color: string;
}

function CoverageTooltip({ active, payload, unit }: {
  active?: boolean;
  payload?: Array<{ payload: ChartDatum }>;
  unit: string;
}) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className="rounded-lg border border-border bg-surface px-3 py-2 shadow-lg text-xs">
      <p className="font-semibold text-fg">{d.label}</p>
      <p className="text-fg-muted mt-0.5">
        <span className="font-bold text-fg">{d.count.toLocaleString()}</span> {unit} · {d.pct.toFixed(1)}%
      </p>
    </div>
  );
}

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
  const chartData = useMemo<ChartDatum[]>(
    () =>
      rows.map((r) => {
        const count = (data[r.key] as number) ?? 0;
        return {
          label: r.label,
          count,
          pct: total > 0 ? (count / total) * 100 : 0,
          color: r.color,
        };
      }),
    [data, rows, total],
  );

  return (
    <ResponsiveContainer width="100%" height={rows.length * 46 + 24}>
      <BarChart
        layout="vertical"
        data={chartData}
        margin={{ top: 4, right: 64, bottom: 4, left: 8 }}
        barCategoryGap="28%"
      >
        <CartesianGrid horizontal={false} stroke="#e2e8f0" strokeDasharray="3 3" />
        <XAxis
          type="number"
          domain={[0, 100]}
          tickFormatter={(v) => `${v}%`}
          tick={{ fill: '#64748b', fontSize: 11 }}
          axisLine={{ stroke: '#e2e8f0' }}
          tickLine={false}
        />
        <YAxis
          type="category"
          dataKey="label"
          width={120}
          tick={{ fill: '#334155', fontSize: 12 }}
          axisLine={false}
          tickLine={false}
        />
        <RechartsTooltip
          cursor={{ fill: 'rgba(148,163,184,0.12)' }}
          content={<CoverageTooltip unit={unit} />}
        />
        <Bar dataKey="pct" radius={[0, 5, 5, 0]} isAnimationActive>
          {chartData.map((d) => (
            <Cell key={d.label} fill={d.color} />
          ))}
          <LabelList
            dataKey="count"
            position="right"
            formatter={(v: number) => v.toLocaleString()}
            style={{ fill: '#0f172a', fontSize: 11, fontWeight: 600 }}
          />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
