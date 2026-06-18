import { useState, useRef, useEffect } from 'react';
import {
  FiSearch, FiArrowLeft, FiChevronLeft, FiChevronRight,
  FiFilter, FiX, FiChevronDown, FiDownload,
} from 'react-icons/fi';
import ReactCountryFlag from 'react-country-flag';
import {
  Card,
  Button,
  Badge,
  Input,
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
  RadioGroup,
  RadioGroupItem,
  Label,
  Slider,
  Skeleton,
  EmptyState,
  Alert,
  toast,
  type BadgeProps,
} from '@juanarenas31/metrik-ui';
import openAccessLogo from '../../assets/open-access.svg';
import closedAccessLogo from '../../assets/closed-access.svg';
import RevistaDetail from './RevistaDetail';
import { ClasificacionTematica } from './ClasificacionTematica';
import {
  useRevistaFiltro,
  COBERTURA_MIN, COBERTURA_MAX, APC_MAX_LIMIT,
  CUARTILES_VALIDOS,
} from '../../hooks/useRevistaFiltro';
import type { FiltroState, Cuartil } from '../../hooks/useRevistaFiltro';
import type { RevistaFiltroItem } from '../../types';
import { getCountryISO2 } from '../../utils/paisISO';

const ALL = '__all__'; // sentinel para Radix Select

type Tone = NonNullable<BadgeProps['tone']>;

// Cuartil → tono semántico oficial.
const CUARTIL_TONE: Record<string, Tone> = { Q1: 'success', Q2: 'primary', Q3: 'warning', Q4: 'danger' };
function cuartilTone(q: string): Tone {
  return CUARTIL_TONE[q.toUpperCase()] ?? 'neutral';
}

// Clases token para el toggle de cuartil (color con significado de dominio).
const CUARTIL_TOGGLE: Record<string, string> = {
  Q1: 'bg-success/10 text-success border-success/40',
  Q2: 'bg-primary/10 text-primary border-primary/40',
  Q3: 'bg-warning/10 text-warning border-warning/40',
  Q4: 'bg-danger/10 text-danger border-danger/40',
};

type ChipDef = {
  key: string;
  label: string;
  value: string;
  tone?: Tone;
  remove: (prev: FiltroState) => FiltroState;
};

const sectionLabel = 'block text-2xs font-bold uppercase tracking-wider text-fg-muted mb-1.5';

function capitalize(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function HighlightMatch({ text, query }: { text: string; query: string }) {
  if (!query) return <>{text}</>;
  const lower = text.toLowerCase();
  const q = query.toLowerCase();
  const idx = lower.indexOf(q);
  if (idx < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, idx)}
      <mark className="bg-primary/20 text-primary font-bold rounded-sm px-px">
        {text.slice(idx, idx + query.length)}
      </mark>
      {text.slice(idx + query.length)}
    </>
  );
}

function getPaisIso2(revista: RevistaFiltroItem): string | null {
  return getCountryISO2(revista.pais, revista.pais_iso2);
}

// ── Dual range slider (metrik Slider) ──────────────────────────────────────────
function RangeField({
  min, max, valueMin, valueMax, step = 1,
  onChangeMin, onChangeMax, formatLabel,
}: {
  min: number; max: number;
  valueMin: number; valueMax: number;
  step?: number;
  onChangeMin: (v: number) => void;
  onChangeMax: (v: number) => void;
  formatLabel?: (v: number) => string;
}) {
  const fmt = formatLabel ?? String;
  return (
    <div>
      <div className="flex justify-between mb-2.5">
        <span className="text-xs font-semibold text-primary">{fmt(valueMin)}</span>
        <span className="text-xs font-semibold text-primary">{fmt(valueMax)}</span>
      </div>
      <Slider
        min={min}
        max={max}
        step={step}
        value={[valueMin, valueMax]}
        onValueChange={(vals) => {
          const [a, b] = vals as number[];
          if (a !== valueMin) onChangeMin(a);
          if (b !== valueMax) onChangeMax(b);
        }}
      />
      <div className="flex justify-between mt-1.5">
        <span className="text-2xs text-fg-muted">{fmt(min)}</span>
        <span className="text-2xs text-fg-muted">{fmt(max)}</span>
      </div>
    </div>
  );
}

// ── Helpers ───────────────────────────────────────────────────────────────────
function getIssn(r: RevistaFiltroItem): string | null {
  const raw = r.issn_print || r.eissn || null;
  if (!raw || raw.trim() === '' || raw === '-' || raw === 'N/A') return null;
  return raw;
}

function QuartilBadge({ cuartil, anio }: { cuartil: string; anio: number | null }) {
  return (
    <div className="text-center">
      <Badge tone={cuartilTone(cuartil)} size="sm" className="font-extrabold">
        {cuartil.toUpperCase()}
      </Badge>
      {anio && <div className="text-2xs text-fg-muted mt-0.5">{anio}</div>}
    </div>
  );
}

// ── Result card ───────────────────────────────────────────────────────────────
function ResultCard({ revista, onClick, filtroAplicado }: { revista: RevistaFiltroItem; onClick: () => void; filtroAplicado: FiltroState }) {
  const issn = getIssn(revista);
  const areas = Array.isArray(revista.areas_tematicas) ? revista.areas_tematicas : [];
  const iso2 = getPaisIso2(revista);

  const filtroTags: { label: string; value: string }[] = [];
  if (filtroAplicado.frecuencia) filtroTags.push({ label: 'Frecuencia', value: capitalize(filtroAplicado.frecuencia) });
  if (revista.apc_usd != null) filtroTags.push({ label: 'APC', value: `$${revista.apc_usd.toLocaleString()}` });

  return (
    <Card
      onClick={issn ? onClick : undefined}
      className={`p-0 overflow-hidden transition-shadow ${
        issn ? 'cursor-pointer hover:border-primary/40 hover:shadow-md' : 'opacity-75 cursor-default'
      }`}
    >
      <div className="flex gap-3 items-stretch">
        {/* ── Left: main content ── */}
        <div className="flex-1 min-w-0 p-3.5">
          {/* Title */}
          <div className="flex items-center gap-1.5 flex-wrap mb-2">
            <span className="font-semibold text-[13px] text-fg leading-snug">{revista.titulo}</span>
            {revista.open_access === true && (
              <img src={openAccessLogo} alt="Open Access" title="Open Access" style={{ width: 16, height: 16, flexShrink: 0, display: 'block' }} />
            )}
            {revista.open_access === false && (
              <img src={closedAccessLogo} alt="Cerrado" title="Cerrado" style={{ width: 16, height: 16, flexShrink: 0, display: 'block' }} />
            )}
          </div>

          {/* Metadata */}
          <div className={`flex flex-wrap items-center gap-1.5 ${areas.length || revista.cobertura_periodos?.length ? 'mb-2' : ''}`}>
            {issn && <span className="text-xs font-mono text-fg-muted">ISSN {issn}</span>}
            {revista.tipo && (
              <Badge tone="primary" size="sm" className="rounded-full">
                {revista.tipo}
              </Badge>
            )}
            {filtroTags.map((t) => (
              <Badge key={t.label} tone="neutral" size="sm">
                <span className="text-fg-muted">{t.label}:</span>&nbsp;{t.value}
              </Badge>
            ))}
            {(revista.match_count ?? 0) > 0 && (
              <Badge tone="warning" size="sm" className="rounded-full font-bold">
                {revista.match_count} área{revista.match_count !== 1 ? 's' : ''}
              </Badge>
            )}
            {!issn && (
              <Badge tone="neutral" size="sm" className="gap-1">
                <FiX size={11} /> Sin ISSN · sin métricas disponibles
              </Badge>
            )}
          </div>

          {revista.cobertura_periodos && revista.cobertura_periodos.length > 0 && (
            <div className={`flex flex-wrap gap-1 ${areas.length ? 'mb-1' : ''}`}>
              <span className="text-xs text-fg-muted self-center">Cobertura:</span>
              {revista.cobertura_periodos.map((p) => (
                <Badge key={`${p.inicio}-${p.fin ?? 'presente'}`} tone="neutral" size="sm">
                  {p.inicio} – {p.fin ?? 'presente'}
                </Badge>
              ))}
            </div>
          )}

          {areas.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {areas.slice(0, 5).map((a) => (
                <Badge key={a} tone="primary" size="sm" className="rounded-full">
                  {a}
                </Badge>
              ))}
              {areas.length > 5 && <span className="text-xs text-fg-muted self-center">+{areas.length - 5}</span>}
            </div>
          )}
        </div>

        {/* ── Right: flag + metrics panel ── */}
        <div className="flex-shrink-0 flex flex-col items-center justify-center gap-2 min-w-[80px] px-3.5 py-3.5 border-l border-border bg-surface-muted/60">
          {iso2 && (
            <ReactCountryFlag countryCode={iso2} svg title={revista.pais} className="block rounded-sm ring-1 ring-border" style={{ width: 32, height: 24 }} />
          )}
          {revista.ultima_metrica?.cuartil && (
            <QuartilBadge cuartil={revista.ultima_metrica.cuartil} anio={revista.ultima_metrica.anio} />
          )}
          {revista.ultima_metrica?.sjr != null && (
            <div className="text-center">
              <div className="text-2xs text-fg-muted font-semibold uppercase tracking-wider">SJR</div>
              <div className="text-xs font-bold text-fg">{revista.ultima_metrica.sjr.toFixed(3)}</div>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}

// ── Main component ────────────────────────────────────────────────────────────
export default function RevistaAdvancedFilter() {
  const {
    tiposDisponibles, frecuenciasDisponibles, conteoPorFrecuencia, paisesDisponibles,
    cuartilesDisponibles,
    qsBroadAreasDisponibles,
    editorialSugerencias, editorialLoading, editorialError, buscarEditoriales,
    filtro, setFiltro, filtroAplicado,
    resultados, total, offset, limit,
    loading, error, buscado,
    aplicarFiltros, setFiltroYAplicar, limpiarFiltros, irPagina,
    exportarExcel, exportando, exportError, exportSlow, exportFiltrosIgnorados,
  } = useRevistaFiltro();

  // Toast de error de export → sonner
  useEffect(() => {
    if (exportError) toast.error('No se pudo generar el Excel, intenta de nuevo.');
  }, [exportError]);

  const [selectedIssn, setSelectedIssn] = useState<string | null>(null);
  const [panelColapsado, setPanelColapsado] = useState(false);
  const [editorialOpen, setEditorialOpen] = useState(false);
  const [editorialHl, setEditorialHl] = useState(0);
  const editorialInputRef = useRef<HTMLInputElement | null>(null);
  const editorialListRef = useRef<HTMLDivElement | null>(null);

  const editorialQueryTrim = filtro.editorial.trim();

  useEffect(() => {
    setEditorialHl(0);
  }, [editorialSugerencias]);

  useEffect(() => {
    if (!editorialOpen) return;
    const el = editorialListRef.current?.querySelector<HTMLElement>(`[data-idx="${editorialHl}"]`);
    el?.scrollIntoView({ block: 'nearest' });
  }, [editorialHl, editorialOpen]);

  function toggleClasificacionBroad(id: number) {
    setFiltro((prev) => ({
      ...prev,
      clasificacion: {
        ...prev.clasificacion,
        broadIds: prev.clasificacion.broadIds.includes(id)
          ? prev.clasificacion.broadIds.filter((x) => x !== id)
          : [...prev.clasificacion.broadIds, id],
      },
    }));
  }

  function toggleClasificacionSubject(id: number) {
    setFiltro((prev) => ({
      ...prev,
      clasificacion: {
        ...prev.clasificacion,
        subjectIds: prev.clasificacion.subjectIds.includes(id)
          ? prev.clasificacion.subjectIds.filter((x) => x !== id)
          : [...prev.clasificacion.subjectIds, id],
      },
    }));
  }

  function toggleClasificacionAsjc(code: string) {
    setFiltro((prev) => ({
      ...prev,
      clasificacion: {
        ...prev.clasificacion,
        asjcCodes: prev.clasificacion.asjcCodes.includes(code)
          ? prev.clasificacion.asjcCodes.filter((x) => x !== code)
          : [...prev.clasificacion.asjcCodes, code],
      },
    }));
  }

  function limpiarClasificacion() {
    setFiltro((prev) => ({
      ...prev,
      clasificacion: { broadIds: [], subjectIds: [], asjcCodes: [] },
    }));
  }

  function toggleCuartil(q: Cuartil) {
    setFiltro((prev) => ({
      ...prev,
      cuartil: prev.cuartil.includes(q) ? prev.cuartil.filter((c) => c !== q) : [...prev.cuartil, q],
    }));
  }

  const coberturaActiva = filtro.cobertura_desde > COBERTURA_MIN || filtro.cobertura_hasta < COBERTURA_MAX;
  const apcActivo = filtro.apc_min > 0 || filtro.apc_max < APC_MAX_LIMIT;

  const cuartilesInvalidos = filtro.cuartil.filter((q) => !(CUARTILES_VALIDOS as readonly string[]).includes(q));

  const chips: ChipDef[] = [];
  const hasClasificacion =
    filtroAplicado.clasificacion.broadIds.length > 0 ||
    filtroAplicado.clasificacion.subjectIds.length > 0 ||
    filtroAplicado.clasificacion.asjcCodes.length > 0;

  if (hasClasificacion) {
    const { asjcCodes, subjectIds, broadIds } = filtroAplicado.clasificacion;
    let value = '';
    if (asjcCodes.length > 0) value = `${asjcCodes.length} ASJC`;
    else if (subjectIds.length > 0) value = `${subjectIds.length} subjects`;
    else if (broadIds.length > 0) value = `${broadIds.length} broads`;
    chips.push({
      key: 'clasificacion',
      label: 'Áreas',
      value,
      remove: (prev) => ({ ...prev, clasificacion: { broadIds: [], subjectIds: [], asjcCodes: [] } }),
    });
  }
  if (filtroAplicado.tipo) {
    chips.push({ key: 'tipo', label: 'Tipo', value: capitalize(filtroAplicado.tipo), remove: (prev) => ({ ...prev, tipo: '' }) });
  }
  if (filtroAplicado.open_access !== null) {
    chips.push({
      key: 'oa',
      label: 'Acceso',
      value: filtroAplicado.open_access ? 'Open Access' : 'Cerrado',
      remove: (prev) => ({ ...prev, open_access: null }),
    });
  }
  if (filtroAplicado.frecuencia) {
    chips.push({ key: 'frec', label: 'Frecuencia', value: capitalize(filtroAplicado.frecuencia), remove: (prev) => ({ ...prev, frecuencia: '' }) });
  }
  if (filtroAplicado.pais) {
    chips.push({ key: 'pais', label: 'País', value: filtroAplicado.pais, remove: (prev) => ({ ...prev, pais: '' }) });
  }
  if (filtroAplicado.cobertura_desde > COBERTURA_MIN || filtroAplicado.cobertura_hasta < COBERTURA_MAX) {
    chips.push({
      key: 'cob',
      label: 'Cobertura',
      value: `${filtroAplicado.cobertura_desde}–${filtroAplicado.cobertura_hasta}`,
      remove: (prev) => ({ ...prev, cobertura_desde: COBERTURA_MIN, cobertura_hasta: COBERTURA_MAX }),
    });
  }
  if (filtroAplicado.apc_min > 0 || filtroAplicado.apc_max < APC_MAX_LIMIT) {
    chips.push({
      key: 'apc',
      label: 'APC',
      value: `$${filtroAplicado.apc_min.toLocaleString()}–$${filtroAplicado.apc_max.toLocaleString()}`,
      remove: (prev) => ({ ...prev, apc_min: 0, apc_max: APC_MAX_LIMIT }),
    });
  }
  for (const q of filtroAplicado.cuartil) {
    chips.push({
      key: `cuartil-${q}`,
      label: 'Cuartil',
      value: q,
      tone: cuartilTone(q),
      remove: (prev) => ({ ...prev, cuartil: prev.cuartil.filter((c) => c !== q) }),
    });
  }
  if (filtroAplicado.editorial.trim()) {
    chips.push({ key: 'editorial', label: 'Editorial', value: `"${filtroAplicado.editorial.trim()}"`, remove: (prev) => ({ ...prev, editorial: '' }) });
  }
  const qsBroadAreaById = new Map(qsBroadAreasDisponibles.map((a) => [a.id, a]));
  for (const id of filtroAplicado.qsBroadIds) {
    const area = qsBroadAreaById.get(id);
    chips.push({
      key: `qs-broad-${id}`,
      label: 'QS',
      value: area?.nombre ?? `#${id}`,
      remove: (prev) => ({ ...prev, qsBroadIds: prev.qsBroadIds.filter((x) => x !== id) }),
    });
  }

  const hasClasificacionActual =
    filtro.clasificacion.broadIds.length > 0 ||
    filtro.clasificacion.subjectIds.length > 0 ||
    filtro.clasificacion.asjcCodes.length > 0;

  const activoCount = [
    hasClasificacionActual,
    !!filtro.tipo,
    filtro.open_access !== null,
    !!filtro.frecuencia,
    !!filtro.pais,
    coberturaActiva,
    apcActivo,
    filtro.cuartil.length > 0,
    !!filtro.editorial.trim(),
    filtro.qsBroadIds.length > 0,
  ].filter(Boolean).length;

  const pagina = Math.floor(offset / limit) + 1;
  const totalPaginas = Math.max(1, Math.ceil(total / limit));

  const oaValue = filtro.open_access === null ? 'all' : filtro.open_access ? 'true' : 'false';

  // ── Detail view ──────────────────────────────────────────────────────────────
  if (selectedIssn) {
    return (
      <div className="space-y-4">
        <Button variant="ghost" size="sm" onClick={() => setSelectedIssn(null)} leftIcon={<FiArrowLeft size={14} />}>
          Volver a resultados
        </Button>
        <RevistaDetail issn={selectedIssn} />
      </div>
    );
  }

  // ── Main layout ──────────────────────────────────────────────────────────────
  return (
    <div className="flex gap-[18px] items-start">
      {/* ── Filter panel ──────────────────────────────────────────────── */}
      <div
        className="flex-shrink-0 sticky top-4 self-start transition-[width] duration-200"
        style={{ width: panelColapsado ? 40 : 272 }}
      >
        <Card className={`h-[calc(100vh-32px)] overflow-y-auto ${panelColapsado ? 'p-2 overflow-hidden' : 'p-4'}`}>
          {panelColapsado ? (
            <button
              type="button"
              onClick={() => setPanelColapsado(false)}
              title="Expandir filtros"
              className="flex flex-col items-center gap-2 w-full"
            >
              <FiFilter size={15} className="text-primary" />
              {activoCount > 0 && (
                <span className="w-4 h-4 rounded-full bg-primary text-primary-fg text-2xs font-bold flex items-center justify-center">
                  {activoCount}
                </span>
              )}
            </button>
          ) : (
            <>
              {/* Header */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-1.5">
                  <FiFilter size={13} className="text-primary" />
                  <span className="text-[13px] font-bold text-fg">Filtros</span>
                  {activoCount > 0 && (
                    <span className="w-4 h-4 rounded-full bg-primary text-primary-fg text-2xs font-bold inline-flex items-center justify-center">
                      {activoCount}
                    </span>
                  )}
                </div>
                <Button variant="ghost" size="icon" onClick={() => setPanelColapsado(true)}>
                  <FiChevronLeft size={14} />
                </Button>
              </div>

              {/* Clasificación Temática */}
              <ClasificacionTematica
                seleccion={filtro.clasificacion}
                onToggleBroad={toggleClasificacionBroad}
                onToggleSubject={toggleClasificacionSubject}
                onToggleAsjc={toggleClasificacionAsjc}
                onLimpiar={limpiarClasificacion}
              />

              {/* Tipo */}
              <div className="mb-3.5">
                <span className={sectionLabel}>Tipo de publicación</span>
                <Select value={filtro.tipo || ALL} onValueChange={(v) => setFiltro((prev) => ({ ...prev, tipo: v === ALL ? '' : v }))}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Todos los tipos" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={ALL}>Todos los tipos</SelectItem>
                    {tiposDisponibles.map((t) => (
                      <SelectItem key={t} value={t}>
                        {capitalize(t)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Open Access */}
              <div className="mb-3.5">
                <span className={sectionLabel}>Acceso</span>
                <RadioGroup
                  value={oaValue}
                  onValueChange={(v) =>
                    setFiltro((prev) => ({ ...prev, open_access: v === 'all' ? null : v === 'true' }))
                  }
                  className="flex flex-col gap-2"
                >
                  {[
                    { label: 'Todos', value: 'all' },
                    { label: 'Solo Open Access', value: 'true' },
                    { label: 'Solo acceso cerrado', value: 'false' },
                  ].map((opt) => (
                    <div key={opt.value} className="flex items-center gap-2">
                      <RadioGroupItem value={opt.value} id={`oa-${opt.value}`} />
                      <Label htmlFor={`oa-${opt.value}`} className="text-xs text-fg-muted cursor-pointer">
                        {opt.label}
                      </Label>
                    </div>
                  ))}
                </RadioGroup>
              </div>

              {/* Frecuencia */}
              <div className="mb-3.5">
                <span className={sectionLabel}>Frecuencia</span>
                <Select value={filtro.frecuencia || ALL} onValueChange={(v) => setFiltro((prev) => ({ ...prev, frecuencia: v === ALL ? '' : v }))}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Todas" />
                  </SelectTrigger>
                  <SelectContent className="select-scroll max-h-60">
                    <SelectItem value={ALL}>Todas</SelectItem>
                    {frecuenciasDisponibles.map((f: string) => (
                      <SelectItem key={f} value={f}>
                        {conteoPorFrecuencia[f] !== undefined
                          ? `${f} (${conteoPorFrecuencia[f]})`
                          : f}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* País */}
              <div className="mb-3.5">
                <span className={sectionLabel}>País</span>
                <Select value={filtro.pais || ALL} onValueChange={(v) => setFiltro((prev) => ({ ...prev, pais: v === ALL ? '' : v }))}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Todos" />
                  </SelectTrigger>
                  <SelectContent className="select-scroll max-h-60">
                    <SelectItem value={ALL}>Todos</SelectItem>
                    {paisesDisponibles.map((p: string) => (
                      <SelectItem key={p} value={p}>
                        {p}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Cuartil */}
              <div className="mb-3.5">
                <span className={sectionLabel}>
                  Cuartil
                  {filtro.cuartil.length > 0 && <span className="ml-1 text-primary normal-case">({filtro.cuartil.length})</span>}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {(cuartilesDisponibles.length > 0 ? cuartilesDisponibles : (CUARTILES_VALIDOS as readonly Cuartil[])).map((q) => {
                    const active = filtro.cuartil.includes(q);
                    return (
                      <button
                        key={q}
                        type="button"
                        onClick={() => toggleCuartil(q)}
                        className={`text-xs font-bold px-2.5 py-1 rounded-md border transition-colors ${
                          active ? CUARTIL_TOGGLE[q.toUpperCase()] ?? 'bg-surface-muted text-fg border-border' : 'bg-surface text-fg-muted border-border hover:border-fg-muted/40'
                        }`}
                      >
                        {q}
                      </button>
                    );
                  })}
                </div>
                {cuartilesInvalidos.length > 0 && (
                  <p className="text-xs text-danger mt-1">Cuartil inválido: {cuartilesInvalidos.join(', ')}</p>
                )}
              </div>

              {/* Editorial */}
              <div className="mb-3.5 relative">
                <span className={sectionLabel}>
                  Editorial
                  {editorialLoading && <span className="ml-1.5 text-fg-muted font-medium normal-case tracking-normal">buscando…</span>}
                </span>
                <div className="relative">
                  <FiSearch size={11} className="absolute left-2 top-1/2 -translate-y-1/2 text-fg-muted pointer-events-none" />
                  <Input
                    ref={editorialInputRef}
                    type="text"
                    size="sm"
                    placeholder="Empieza a escribir..."
                    value={filtro.editorial}
                    role="combobox"
                    aria-expanded={editorialOpen}
                    aria-controls="editorial-listbox"
                    aria-autocomplete="list"
                    aria-busy={editorialLoading}
                    className={`pl-7 ${filtro.editorial ? 'pr-12' : 'pr-7'}`}
                    onChange={(e) => {
                      const value = e.target.value;
                      setFiltro((prev) => ({ ...prev, editorial: value }));
                      setEditorialOpen(true);
                      buscarEditoriales(value);
                    }}
                    onFocus={() => {
                      setEditorialOpen(true);
                      if (editorialSugerencias.length === 0 && !editorialLoading) {
                        buscarEditoriales(filtro.editorial, { immediate: true });
                      }
                    }}
                    onBlur={() => setTimeout(() => setEditorialOpen(false), 150)}
                    onKeyDown={(e) => {
                      if (!editorialOpen) {
                        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                          setEditorialOpen(true);
                          e.preventDefault();
                        }
                        return;
                      }
                      if (e.key === 'ArrowDown') {
                        e.preventDefault();
                        setEditorialHl((i) => Math.min(editorialSugerencias.length - 1, i + 1));
                      } else if (e.key === 'ArrowUp') {
                        e.preventDefault();
                        setEditorialHl((i) => Math.max(0, i - 1));
                      } else if (e.key === 'Enter') {
                        const pick = editorialSugerencias[editorialHl];
                        if (pick) {
                          e.preventDefault();
                          setFiltro((prev) => ({ ...prev, editorial: pick }));
                          setEditorialOpen(false);
                        }
                      } else if (e.key === 'Escape') {
                        setEditorialOpen(false);
                      }
                    }}
                  />
                  {filtro.editorial && (
                    <button
                      type="button"
                      onClick={() => {
                        setFiltro((prev) => ({ ...prev, editorial: '' }));
                        buscarEditoriales('', { immediate: true });
                        editorialInputRef.current?.focus();
                      }}
                      title="Limpiar"
                      aria-label="Limpiar editorial"
                      className="absolute right-6 top-1/2 -translate-y-1/2 text-fg-muted p-0.5 inline-flex"
                    >
                      <FiX size={12} />
                    </button>
                  )}
                  <FiChevronDown
                    size={12}
                    className="absolute right-2 top-1/2 text-fg-muted pointer-events-none transition-transform"
                    style={{ transform: `translateY(-50%) rotate(${editorialOpen ? 180 : 0}deg)` }}
                  />
                </div>

                {editorialOpen && (
                  <div
                    id="editorial-listbox"
                    role="listbox"
                    ref={editorialListRef}
                    className="absolute top-full left-0 right-0 z-dropdown mt-1 max-h-60 overflow-y-auto bg-surface border border-border rounded-lg shadow-lg"
                  >
                    {editorialError ? (
                      <div className="text-xs text-danger px-3 py-2.5">
                        {editorialError}{' '}
                        <button
                          type="button"
                          onMouseDown={() => buscarEditoriales(filtro.editorial, { immediate: true })}
                          className="text-primary underline"
                        >
                          reintentar
                        </button>
                      </div>
                    ) : editorialLoading && editorialSugerencias.length === 0 ? (
                      <div className="flex flex-col gap-1 p-2">
                        {Array.from({ length: 4 }).map((_, i) => (
                          <Skeleton key={i} className="h-[18px] rounded" />
                        ))}
                      </div>
                    ) : editorialSugerencias.length === 0 ? (
                      <div className="text-xs text-fg-muted px-3 py-2.5 italic">
                        {editorialQueryTrim ? (
                          <>
                            Sin coincidencias — se enviará <strong className="text-fg">"{editorialQueryTrim}"</strong> como búsqueda libre
                          </>
                        ) : (
                          'Sin sugerencias'
                        )}
                      </div>
                    ) : (
                      editorialSugerencias.map((ed, idx) => {
                        const active = idx === editorialHl;
                        return (
                          <div
                            key={ed}
                            data-idx={idx}
                            role="option"
                            aria-selected={active}
                            onMouseDown={() => {
                              setFiltro((prev) => ({ ...prev, editorial: ed }));
                              setEditorialOpen(false);
                            }}
                            onMouseEnter={() => setEditorialHl(idx)}
                            className={`text-xs px-3 py-1.5 cursor-pointer truncate border-l-2 ${
                              active ? 'text-fg bg-primary/10 border-primary' : 'text-fg-muted border-transparent'
                            }`}
                          >
                            <HighlightMatch text={ed} query={editorialQueryTrim} />
                          </div>
                        );
                      })
                    )}
                  </div>
                )}
              </div>

              {/* Cobertura range */}
              <div className="mb-5">
                <span className={sectionLabel}>Cobertura (año)</span>
                <RangeField
                  min={COBERTURA_MIN}
                  max={COBERTURA_MAX}
                  valueMin={filtro.cobertura_desde}
                  valueMax={filtro.cobertura_hasta}
                  onChangeMin={(v) => setFiltro((prev) => ({ ...prev, cobertura_desde: v }))}
                  onChangeMax={(v) => setFiltro((prev) => ({ ...prev, cobertura_hasta: v }))}
                />
              </div>

              {/* APC range */}
              <div className="mb-5">
                <span className={sectionLabel}>APC (USD)</span>
                <RangeField
                  min={0}
                  max={APC_MAX_LIMIT}
                  step={50}
                  valueMin={filtro.apc_min}
                  valueMax={filtro.apc_max}
                  formatLabel={(v) => `$${v.toLocaleString()}`}
                  onChangeMin={(v) => setFiltro((prev) => ({ ...prev, apc_min: v }))}
                  onChangeMax={(v) => setFiltro((prev) => ({ ...prev, apc_max: v }))}
                />
              </div>

              {/* Actions */}
              <div className="flex flex-col gap-2">
                <Button
                  variant="primary"
                  fullWidth
                  onClick={aplicarFiltros}
                  disabled={loading || cuartilesInvalidos.length > 0}
                  loading={loading}
                >
                  {loading ? 'Buscando...' : 'Buscar'}
                </Button>
                {activoCount > 0 && (
                  <Button variant="ghost" size="sm" fullWidth onClick={limpiarFiltros}>
                    Limpiar filtros
                  </Button>
                )}
              </div>
            </>
          )}
        </Card>
      </div>

      {/* ── Results panel ──────────────────────────────────────────────── */}
      <div className="flex-1 min-w-0">
        {error && (
          <Alert tone="danger" className="mb-3">
            {error}
          </Alert>
        )}

        {loading && (
          <div className="flex flex-col gap-2.5">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-[88px] rounded-2xl" />
            ))}
          </div>
        )}

        {!buscado && !loading && !error && (
          <Card>
            <EmptyState
              icon={<FiFilter size={20} />}
              title="Configura tus filtros"
              description='Selecciona uno o más filtros y haz clic en "Buscar" para ver resultados.'
              className="py-16"
            />
          </Card>
        )}

        {!loading && buscado && chips.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 mb-2.5">
            <span className="text-2xs font-bold uppercase tracking-wider text-fg-muted mr-0.5">Filtros activos:</span>
            {chips.map((chip) => (
              <Badge key={chip.key} tone={chip.tone ?? 'primary'} className="gap-1 rounded-full pr-1">
                <span className="text-2xs font-bold uppercase tracking-wide opacity-70">{chip.label}:</span>
                {chip.value}
                <button
                  type="button"
                  onClick={() => setFiltroYAplicar(chip.remove)}
                  aria-label={`Quitar filtro ${chip.label}`}
                  title="Quitar filtro"
                  className="inline-flex items-center justify-center w-4 h-4 rounded-full hover:bg-fg/10 ml-0.5"
                >
                  <FiX size={11} />
                </button>
              </Badge>
            ))}
            <Button variant="link" size="sm" onClick={limpiarFiltros} className="ml-1">
              Limpiar todo
            </Button>
          </div>
        )}

        {!loading && buscado && (
          <>
            <div className="flex items-center justify-between mb-2.5 gap-2.5 flex-wrap">
              <p className="text-[13px] text-fg-muted">
                <span className="font-semibold text-fg">
                  {total.toLocaleString()}
                  {resultados.length >= limit ? '+' : ''}
                </span>{' '}
                revista{total !== 1 ? 's' : ''} encontrada{total !== 1 ? 's' : ''}
              </p>
              <div className="flex items-center gap-2.5">
                {totalPaginas > 1 && (
                  <p className="text-xs text-fg-muted">
                    Página {pagina} de {totalPaginas}
                  </p>
                )}
                <Button
                  variant="primary"
                  size="sm"
                  onClick={exportarExcel}
                  disabled={chips.length === 0 || exportando}
                  loading={exportando}
                  leftIcon={!exportando ? <FiDownload size={13} /> : undefined}
                  title={
                    chips.length === 0
                      ? 'Aplica al menos un filtro para exportar'
                      : exportFiltrosIgnorados.length > 0
                      ? `Algunos filtros se omitirán: ${exportFiltrosIgnorados.join(', ')}`
                      : 'Exportar resultados a Excel (.xlsx)'
                  }
                >
                  {exportando ? 'Generando archivo…' : 'Exportar a Excel'}
                </Button>
              </div>
            </div>

            {exportando && exportSlow && (
              <Alert tone="warning" className="mb-2.5 text-xs py-1.5">
                Esto puede tardar unos segundos…
              </Alert>
            )}

            {!exportando && exportFiltrosIgnorados.length > 0 && chips.length > 0 && (
              <p className="text-xs text-fg-muted mb-2.5">
                <strong className="text-fg">Nota:</strong> el Excel no aplicará: {exportFiltrosIgnorados.join(', ')}.
              </p>
            )}

            {resultados.length === 0 ? (
              <Card>
                <EmptyState title="Sin resultados" description="Prueba ajustando los filtros." className="py-12" />
              </Card>
            ) : (
              <div className="flex flex-col gap-2.5">
                {resultados.map((r, i) => {
                  const issn = getIssn(r);
                  return (
                    <ResultCard
                      key={issn ? `issn-${issn}` : `idx-${i}`}
                      revista={r}
                      onClick={() => issn && setSelectedIssn(issn)}
                      filtroAplicado={filtroAplicado}
                    />
                  );
                })}
              </div>
            )}

            {(offset > 0 || resultados.length >= limit) && (
              <div className="flex items-center justify-center gap-3 mt-5">
                {offset > 0 && (
                  <Button variant="outline" size="sm" onClick={() => irPagina(Math.max(0, offset - limit))} leftIcon={<FiChevronLeft size={14} />}>
                    Anterior
                  </Button>
                )}
                <span className="text-xs text-fg-muted">Página {pagina}</span>
                {resultados.length >= limit && (
                  <Button variant="outline" size="sm" onClick={() => irPagina(offset + limit)} rightIcon={<FiChevronRight size={14} />}>
                    Siguiente
                  </Button>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
