import { useState, useRef, useEffect } from 'react';
import {
  FiSearch, FiArrowLeft, FiChevronLeft, FiChevronRight,
  FiFilter, FiX, FiChevronDown, FiDownload,
} from 'react-icons/fi';
import ReactCountryFlag from 'react-country-flag';
import openAccessLogo  from '../../assets/open-access.svg';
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

type ChipDef = {
  key: string;
  label: string;
  value: string;
  color?: { bg: string; color: string };
  remove: (prev: FiltroState) => FiltroState;
};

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
      <mark style={{ background: 'rgba(59,130,246,0.18)', color: '#1E3A8A', fontWeight: 700, borderRadius: 3, padding: '0 1px' }}>
        {text.slice(idx, idx + query.length)}
      </mark>
      {text.slice(idx + query.length)}
    </>
  );
}

function getPaisIso2(revista: RevistaFiltroItem): string | null {
  return getCountryISO2(revista.pais, revista.pais_iso2);
}

// ── Range slider styles ───────────────────────────────────────────────────────
const RANGE_STYLES = `
  .rv-range {
    -webkit-appearance: none; appearance: none;
    position: absolute; width: 100%; height: 4px;
    background: transparent; pointer-events: none;
    top: 50%; transform: translateY(-50%); margin: 0; padding: 0; outline: none;
  }
  .rv-range::-webkit-slider-thumb {
    -webkit-appearance: none; appearance: none;
    width: 16px; height: 16px; border-radius: 50%;
    background: white; border: 2.5px solid #3B82F6;
    box-shadow: 0 1px 6px rgba(59,130,246,0.35);
    pointer-events: all; cursor: pointer;
    transition: transform 0.1s;
  }
  .rv-range::-webkit-slider-thumb:hover { transform: scale(1.15); }
  .rv-range::-moz-range-thumb {
    width: 16px; height: 16px; border-radius: 50%;
    background: white; border: 2.5px solid #3B82F6;
    box-shadow: 0 1px 6px rgba(59,130,246,0.35);
    pointer-events: all; cursor: pointer;
  }
  @keyframes rv-spin { to { transform: rotate(360deg); } }
  @keyframes rv-toast-in {
    from { opacity: 0; transform: translateY(8px); }
    to   { opacity: 1; transform: translateY(0); }
  }
`;



const INPUT_STYLE: React.CSSProperties = {
  background: 'rgba(255,255,255,0.9)',
  border: '1.5px solid rgba(203,213,225,0.6)',
  color: '#0F172A',
  borderRadius: 8,
  padding: '6px 10px',
  fontSize: 13,
  width: '100%',
  outline: 'none',
  boxSizing: 'border-box',
};

const SECTION_LABEL: React.CSSProperties = {
  fontSize: 10,
  fontWeight: 700,
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
  color: '#94A3B8',
  display: 'block',
  marginBottom: 6,
};

// ── Dual range slider ─────────────────────────────────────────────────────────
function RangeSlider({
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
  const fmt   = formatLabel ?? String;
  const range = max - min || 1;
  const pMin  = ((valueMin - min) / range) * 100;
  const pMax  = ((valueMax - min) / range) * 100;

  return (
    <div>
      {/* Current values */}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
        <span style={{ fontSize: 12, fontWeight: 600, color: '#1E40AF' }}>{fmt(valueMin)}</span>
        <span style={{ fontSize: 12, fontWeight: 600, color: '#1E40AF' }}>{fmt(valueMax)}</span>
      </div>

      {/* Track + thumbs */}
      <div style={{ position: 'relative', height: 24 }}>
        {/* Filled track */}
        <div style={{
          position: 'absolute', top: '50%', transform: 'translateY(-50%)',
          left: 0, right: 0, height: 4, borderRadius: 2, pointerEvents: 'none',
          background: `linear-gradient(to right,
            #E2E8F0 ${pMin}%,
            #3B82F6 ${pMin}%,
            #3B82F6 ${pMax}%,
            #E2E8F0 ${pMax}%)`,
        }} />
        {/* Min thumb */}
        <input
          type="range" className="rv-range"
          min={min} max={max} step={step} value={valueMin}
          style={{ zIndex: valueMin >= valueMax - (range * 0.05) ? 5 : 3 }}
          onChange={e => { const v = +e.target.value; if (v <= valueMax) onChangeMin(v); }}
        />
        {/* Max thumb */}
        <input
          type="range" className="rv-range"
          min={min} max={max} step={step} value={valueMax}
          style={{ zIndex: 4 }}
          onChange={e => { const v = +e.target.value; if (v >= valueMin) onChangeMax(v); }}
        />
      </div>

      {/* Extremes labels */}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
        <span style={{ fontSize: 10, color: '#94A3B8' }}>{fmt(min)}</span>
        <span style={{ fontSize: 10, color: '#94A3B8' }}>{fmt(max)}</span>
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

const QUARTIL_COLORS: Record<string, { bg: string; color: string }> = {
  Q1: { bg: 'rgba(5,150,105,0.12)',  color: '#065F46' },
  Q2: { bg: 'rgba(59,130,246,0.12)', color: '#1E40AF' },
  Q3: { bg: 'rgba(245,158,11,0.12)', color: '#92400E' },
  Q4: { bg: 'rgba(239,68,68,0.10)',  color: '#991B1B' },
};

function QuartilBadge({ cuartil, anio }: { cuartil: string; anio: number | null }) {
  const q = cuartil.toUpperCase();
  const colors = QUARTIL_COLORS[q] ?? { bg: 'rgba(100,116,139,0.1)', color: '#475569' };
  return (
    <div style={{ textAlign: 'center' }}>
      <div style={{
        fontSize: 13, fontWeight: 800, letterSpacing: '-0.01em',
        background: colors.bg, color: colors.color,
        borderRadius: 6, padding: '3px 10px', lineHeight: 1.3,
      }}>
        {q}
      </div>
      {anio && <div style={{ fontSize: 9, color: '#94A3B8', marginTop: 2 }}>{anio}</div>}
    </div>
  );
}

// ── Result card ───────────────────────────────────────────────────────────────
function ResultCard({ revista, onClick, filtroAplicado }: { revista: RevistaFiltroItem; onClick: () => void; filtroAplicado: FiltroState }) {
  const issn    = getIssn(revista);
  const areas   = Array.isArray(revista.areas_tematicas) ? revista.areas_tematicas : [];
  const iso2    = getPaisIso2(revista);

  const filtroTags: { label: string; value: string }[] = [];
  if (filtroAplicado.frecuencia) filtroTags.push({ label: 'Frecuencia', value: capitalize(filtroAplicado.frecuencia) });
  if (revista.apc_usd != null)   filtroTags.push({ label: 'APC', value: `$${revista.apc_usd.toLocaleString()}` });

  return (
    <div
      onClick={issn ? onClick : undefined}
      style={{
        background: issn ? 'rgba(255,255,255,0.9)' : 'rgba(248,250,252,0.8)',
        border: '1.5px solid rgba(203,213,225,0.5)',
        borderRadius: 14, padding: '14px 16px',
        boxShadow: '0 1px 4px rgba(15,23,42,0.04)',
        opacity: issn ? 1 : 0.75,
        cursor: issn ? 'pointer' : 'default',
        transition: 'border-color 0.15s, box-shadow 0.15s',
      }}
      onMouseEnter={e => {
        if (!issn) return;
        const el = e.currentTarget as HTMLElement;
        el.style.borderColor = 'rgba(59,130,246,0.4)';
        el.style.boxShadow   = '0 4px 12px rgba(30,64,175,0.1)';
      }}
      onMouseLeave={e => {
        const el = e.currentTarget as HTMLElement;
        el.style.borderColor = 'rgba(203,213,225,0.5)';
        el.style.boxShadow   = '0 1px 4px rgba(15,23,42,0.04)';
      }}
    >
      <div style={{ display: 'flex', gap: 12, alignItems: 'stretch' }}>

        {/* ── Left: main content ── */}
        <div style={{ flex: 1, minWidth: 0 }}>
          {/* Title */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
            <span style={{ fontWeight: 600, fontSize: 13, color: '#1E3A8A', lineHeight: 1.35 }}>
              {revista.titulo}
            </span>
            {revista.open_access === true  && <img src={openAccessLogo}   alt="Open Access" title="Open Access" style={{ width: 16, height: 16, flexShrink: 0, display: 'block' }} />}
            {revista.open_access === false && <img src={closedAccessLogo} alt="Cerrado"     title="Cerrado"     style={{ width: 16, height: 16, flexShrink: 0, display: 'block' }} />}
          </div>

          {/* Metadata */}
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6, marginBottom: areas.length || revista.cobertura_periodos?.length ? 8 : 0 }}>
            {issn && <span style={{ fontSize: 11, fontFamily: 'monospace', color: '#64748B' }}>ISSN {issn}</span>}
            {revista.tipo && (
              <span style={{ padding: '2px 8px', borderRadius: 999, fontSize: 11, background: 'rgba(30,64,175,0.07)', color: '#1E40AF' }}>
                {revista.tipo}
              </span>
            )}
            {filtroTags.map(t => (
              <span key={t.label} style={{ fontSize: 11, color: '#475569', background: 'rgba(100,116,139,0.08)', borderRadius: 6, padding: '2px 7px' }}>
                <span style={{ color: '#94A3B8' }}>{t.label}:</span> {t.value}
              </span>
            ))}
            {(revista.match_count ?? 0) > 0 && (
              <span style={{ padding: '2px 8px', borderRadius: 999, fontSize: 11, fontWeight: 700, background: 'rgba(245,158,11,0.12)', color: '#D97706' }}>
                {revista.match_count} área{revista.match_count !== 1 ? 's' : ''}
              </span>
            )}
            {!issn && (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 11, color: '#94A3B8', background: 'rgba(148,163,184,0.1)', borderRadius: 6, padding: '2px 8px' }}>
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                Sin ISSN · sin métricas disponibles
              </span>
            )}
          </div>

          {revista.cobertura_periodos && revista.cobertura_periodos.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: areas.length ? 4 : 0 }}>
              <span style={{ fontSize: 11, color: '#94A3B8', alignSelf: 'center' }}>Cobertura:</span>
              {revista.cobertura_periodos.map((p, i) => (
                <span key={i} style={{ fontSize: 11, color: '#475569', background: 'rgba(100,116,139,0.08)', borderRadius: 6, padding: '2px 7px' }}>
                  {p.inicio} – {p.fin ?? 'presente'}
                </span>
              ))}
            </div>
          )}

          {areas.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
              {areas.slice(0, 5).map(a => (
                <span key={a} style={{ padding: '2px 8px', borderRadius: 999, fontSize: 11, background: 'rgba(59,130,246,0.07)', color: '#1E40AF' }}>
                  {a}
                </span>
              ))}
              {areas.length > 5 && <span style={{ fontSize: 11, color: '#94A3B8' }}>+{areas.length - 5}</span>}
            </div>
          )}
        </div>

        {/* ── Right: flag + metrics panel ── */}
        <div style={{
          flexShrink: 0, display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center',
          gap: 8, minWidth: 80,
          margin: '-14px -16px -14px 0',
          padding: '14px 14px',
          borderLeft: '1px solid rgba(203,213,225,0.5)',
          background: 'rgba(248,250,252,0.6)',
          borderRadius: '0 12px 12px 0',
        }}>
          {iso2 && (
            <ReactCountryFlag countryCode={iso2} svg title={revista.pais} style={{ width: 32, height: 24, borderRadius: 3, display: 'block', boxShadow: '0 0 0 1px rgba(0,0,0,0.12)' }} />
          )}
          {revista.ultima_metrica?.cuartil && (
            <QuartilBadge cuartil={revista.ultima_metrica.cuartil} anio={revista.ultima_metrica.anio} />
          )}
          {revista.ultima_metrica?.sjr != null && (
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 9, color: '#94A3B8', fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase' }}>SJR</div>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#334155' }}>{revista.ultima_metrica.sjr.toFixed(3)}</div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────
export default function RevistaAdvancedFilter() {
  const {
    tiposDisponibles, frecuenciasDisponibles, paisesDisponibles,
    cuartilesDisponibles,
    qsBroadAreasDisponibles,
    editorialSugerencias, editorialLoading, editorialError, buscarEditoriales,
    filtro, setFiltro, filtroAplicado,
    resultados, total, offset, limit,
    loading, error, buscado,
    aplicarFiltros, setFiltroYAplicar, limpiarFiltros, irPagina,
    exportarExcel, exportando, exportError, exportSlow, exportFiltrosIgnorados,
  } = useRevistaFiltro();

  // Auto-hide del toast de error de export
  const [exportToastVisible, setExportToastVisible] = useState(false);
  useEffect(() => {
    if (!exportError) { setExportToastVisible(false); return; }
    setExportToastVisible(true);
    const t = setTimeout(() => setExportToastVisible(false), 4000);
    return () => clearTimeout(t);
  }, [exportError]);

  const [selectedIssn,   setSelectedIssn]   = useState<string | null>(null);
  const savedScroll = useRef(0);
  const [panelColapsado, setPanelColapsado] = useState(false);
  const [editorialOpen,  setEditorialOpen]  = useState(false);
  const [editorialHl,    setEditorialHl]    = useState(0);
  const editorialInputRef = useRef<HTMLInputElement | null>(null);
  const editorialListRef  = useRef<HTMLDivElement | null>(null);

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
    setFiltro(prev => ({
      ...prev,
      clasificacion: {
        ...prev.clasificacion,
        broadIds: prev.clasificacion.broadIds.includes(id)
          ? prev.clasificacion.broadIds.filter(x => x !== id)
          : [...prev.clasificacion.broadIds, id],
      },
    }));
  }

  function toggleClasificacionSubject(id: number) {
    setFiltro(prev => ({
      ...prev,
      clasificacion: {
        ...prev.clasificacion,
        subjectIds: prev.clasificacion.subjectIds.includes(id)
          ? prev.clasificacion.subjectIds.filter(x => x !== id)
          : [...prev.clasificacion.subjectIds, id],
      },
    }));
  }

  function toggleClasificacionAsjc(code: string) {
    setFiltro(prev => ({
      ...prev,
      clasificacion: {
        ...prev.clasificacion,
        asjcCodes: prev.clasificacion.asjcCodes.includes(code)
          ? prev.clasificacion.asjcCodes.filter(x => x !== code)
          : [...prev.clasificacion.asjcCodes, code],
      },
    }));
  }

  function limpiarClasificacion() {
    setFiltro(prev => ({
      ...prev,
      clasificacion: { broadIds: [], subjectIds: [], asjcCodes: [] },
    }));
  }


  function toggleCuartil(q: Cuartil) {
    setFiltro(prev => ({
      ...prev,
      cuartil: prev.cuartil.includes(q)
        ? prev.cuartil.filter(c => c !== q)
        : [...prev.cuartil, q],
    }));
  }

  const coberturaActiva = filtro.cobertura_desde > COBERTURA_MIN || filtro.cobertura_hasta < COBERTURA_MAX;
  const apcActivo       = filtro.apc_min > 0 || filtro.apc_max < APC_MAX_LIMIT;

  const cuartilesInvalidos = filtro.cuartil.filter(
    q => !(CUARTILES_VALIDOS as readonly string[]).includes(q)
  );

  const chips: ChipDef[] = [];
  const hasClasificacion =
    filtroAplicado.clasificacion.broadIds.length > 0 ||
    filtroAplicado.clasificacion.subjectIds.length > 0 ||
    filtroAplicado.clasificacion.asjcCodes.length > 0;

  if (hasClasificacion) {
    const { asjcCodes, subjectIds, broadIds } = filtroAplicado.clasificacion;
    let label = 'Áreas';
    let value = '';
    if (asjcCodes.length > 0) {
      value = `${asjcCodes.length} ASJC`;
    } else if (subjectIds.length > 0) {
      value = `${subjectIds.length} subjects`;
    } else if (broadIds.length > 0) {
      value = `${broadIds.length} broads`;
    }
    chips.push({
      key: 'clasificacion',
      label,
      value,
      remove: prev => ({ ...prev, clasificacion: { broadIds: [], subjectIds: [], asjcCodes: [] } }),
    });
  }
  if (filtroAplicado.tipo) {
    chips.push({
      key: 'tipo',
      label: 'Tipo',
      value: capitalize(filtroAplicado.tipo),
      remove: prev => ({ ...prev, tipo: '' }),
    });
  }
  if (filtroAplicado.open_access !== null) {
    chips.push({
      key: 'oa',
      label: 'Acceso',
      value: filtroAplicado.open_access ? 'Open Access' : 'Cerrado',
      remove: prev => ({ ...prev, open_access: null }),
    });
  }
  if (filtroAplicado.frecuencia) {
    chips.push({
      key: 'frec',
      label: 'Frecuencia',
      value: capitalize(filtroAplicado.frecuencia),
      remove: prev => ({ ...prev, frecuencia: '' }),
    });
  }
  if (filtroAplicado.pais) {
    chips.push({
      key: 'pais',
      label: 'País',
      value: filtroAplicado.pais,
      remove: prev => ({ ...prev, pais: '' }),
    });
  }
  if (filtroAplicado.cobertura_desde > COBERTURA_MIN || filtroAplicado.cobertura_hasta < COBERTURA_MAX) {
    chips.push({
      key: 'cob',
      label: 'Cobertura',
      value: `${filtroAplicado.cobertura_desde}–${filtroAplicado.cobertura_hasta}`,
      remove: prev => ({ ...prev, cobertura_desde: COBERTURA_MIN, cobertura_hasta: COBERTURA_MAX }),
    });
  }
  if (filtroAplicado.apc_min > 0 || filtroAplicado.apc_max < APC_MAX_LIMIT) {
    chips.push({
      key: 'apc',
      label: 'APC',
      value: `$${filtroAplicado.apc_min.toLocaleString()}–$${filtroAplicado.apc_max.toLocaleString()}`,
      remove: prev => ({ ...prev, apc_min: 0, apc_max: APC_MAX_LIMIT }),
    });
  }
  for (const q of filtroAplicado.cuartil) {
    chips.push({
      key: `cuartil-${q}`,
      label: 'Cuartil',
      value: q,
      color: QUARTIL_COLORS[q],
      remove: prev => ({ ...prev, cuartil: prev.cuartil.filter(c => c !== q) }),
    });
  }
  if (filtroAplicado.editorial.trim()) {
    chips.push({
      key: 'editorial',
      label: 'Editorial',
      value: `"${filtroAplicado.editorial.trim()}"`,
      remove: prev => ({ ...prev, editorial: '' }),
    });
  }
  for (const id of filtroAplicado.qsBroadIds) {
    const area = qsBroadAreasDisponibles.find(a => a.id === id);
    chips.push({
      key: `qs-broad-${id}`,
      label: 'QS',
      value: area?.nombre ?? `#${id}`,
      remove: prev => ({ ...prev, qsBroadIds: prev.qsBroadIds.filter(x => x !== id) }),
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

  const pagina       = Math.floor(offset / limit) + 1;
  const totalPaginas = Math.max(1, Math.ceil(total / limit));

  // ── Detail view ──────────────────────────────────────────────────────────────
  if (selectedIssn) {
    return (
      <div className="space-y-4">
        <style>{RANGE_STYLES}</style>
        <button
          onClick={() => { setSelectedIssn(null); requestAnimationFrame(() => window.scrollTo(0, savedScroll.current)); }}
          style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, color: '#3B82F6', background: 'none', border: 'none', padding: 0, cursor: 'pointer' }}
        >
          <FiArrowLeft size={14} /> Volver a resultados
        </button>
        <RevistaDetail issn={selectedIssn} />
      </div>
    );
  }

  // ── Main layout ──────────────────────────────────────────────────────────────
  return (
    <>
      <style>{RANGE_STYLES}</style>

      {/* Export error toast (fixed, bottom-right) */}
      {exportToastVisible && exportError && (
        <div
          role="alert"
          style={{
            position: 'fixed', bottom: 24, right: 24, zIndex: 9999,
            background: 'rgba(220,38,38,0.10)',
            border: '1px solid rgba(220,38,38,0.30)',
            color: '#B91C1C',
            borderRadius: 10, padding: '10px 14px',
            fontSize: 13, fontWeight: 500,
            boxShadow: '0 8px 20px rgba(15,23,42,0.15)',
            display: 'inline-flex', alignItems: 'center', gap: 8,
            maxWidth: 360,
            animation: 'rv-toast-in 0.2s ease both',
          }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
          <span>No se pudo generar el Excel, intenta de nuevo.</span>
          <button
            type="button"
            onClick={() => setExportToastVisible(false)}
            aria-label="Cerrar"
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#B91C1C', padding: 2, display: 'inline-flex' }}
          >
            <FiX size={13} />
          </button>
        </div>
      )}

      <div style={{ display: 'flex', gap: 18, alignItems: 'flex-start' }}>

        {/* ── Filter panel ──────────────────────────────────────────────── */}
        <div style={{ width: panelColapsado ? 40 : 272, flexShrink: 0, transition: 'width 0.2s ease', overflow: 'hidden', position: 'sticky', top: 16, alignSelf: 'flex-start' }}>
          <div style={{
            background: 'rgba(255,255,255,0.9)',
            border: '1.5px solid rgba(203,213,225,0.5)',
            borderRadius: 16,
            boxShadow: '0 2px 8px rgba(15,23,42,0.06)',
            padding: panelColapsado ? '12px 8px' : 16,
            maxHeight: 'calc(100vh - 32px)',
            overflowY: 'auto',
          }}>

            {panelColapsado ? (
              <button
                onClick={() => setPanelColapsado(false)}
                title="Expandir filtros"
                style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, width: '100%' }}
              >
                <FiFilter size={15} style={{ color: '#3B82F6' }} />
                {activoCount > 0 && (
                  <span style={{ width: 16, height: 16, borderRadius: '50%', background: '#3B82F6', color: 'white', fontSize: 10, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {activoCount}
                  </span>
                )}
              </button>
            ) : (
              <>
                {/* Header */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <FiFilter size={13} style={{ color: '#3B82F6' }} />
                    <span style={{ fontSize: 13, fontWeight: 700, color: '#1E3A8A' }}>Filtros</span>
                    {activoCount > 0 && (
                      <span style={{ width: 16, height: 16, borderRadius: '50%', background: '#3B82F6', color: 'white', fontSize: 10, fontWeight: 700, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                        {activoCount}
                      </span>
                    )}
                  </div>
                  <button onClick={() => setPanelColapsado(true)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94A3B8', padding: 2 }}>
                    <FiChevronLeft size={14} />
                  </button>
                </div>

                {/* Áreas */}
                {/* Clasificación Temática (QS Broad / Subject / ASJC) */}
                <ClasificacionTematica
                  seleccion={filtro.clasificacion}
                  onToggleBroad={toggleClasificacionBroad}
                  onToggleSubject={toggleClasificacionSubject}
                  onToggleAsjc={toggleClasificacionAsjc}
                  onLimpiar={limpiarClasificacion}
                />

                {/* Tipo */}
                <div style={{ marginBottom: 14 }}>
                  <span style={SECTION_LABEL}>Tipo de publicación</span>
                  <select
                    value={filtro.tipo}
                    onChange={e => setFiltro(prev => ({ ...prev, tipo: e.target.value }))}
                    style={{ ...INPUT_STYLE, cursor: 'pointer' }}
                  >
                    <option value="">Todos los tipos</option>
                    {tiposDisponibles.map(t => (
                      <option key={t} value={t}>{capitalize(t)}</option>
                    ))}
                  </select>
                </div>

                {/* Open Access */}
                <div style={{ marginBottom: 14 }}>
                  <span style={SECTION_LABEL}>Acceso</span>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {([
                      { label: 'Todos',               value: null  },
                      { label: 'Solo Open Access',    value: true  },
                      { label: 'Solo acceso cerrado', value: false },
                    ] as { label: string; value: boolean | null }[]).map(opt => (
                      <label key={String(opt.value)} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: '#475569', cursor: 'pointer' }}>
                        <input
                          type="radio" name="oa_filtro"
                          checked={filtro.open_access === opt.value}
                          onChange={() => setFiltro(prev => ({ ...prev, open_access: opt.value }))}
                          style={{ accentColor: '#3B82F6' }}
                        />
                        {opt.label}
                      </label>
                    ))}
                  </div>
                </div>

                {/* Frecuencia */}
                <div style={{ marginBottom: 14 }}>
                  <span style={SECTION_LABEL}>Frecuencia</span>
                  <select
                    value={filtro.frecuencia}
                    onChange={e => setFiltro(prev => ({ ...prev, frecuencia: e.target.value }))}
                    style={{ ...INPUT_STYLE, cursor: 'pointer' }}
                  >
                    <option value="">Todas</option>
                    {frecuenciasDisponibles.map((f: string) => <option key={f} value={f}>{f}</option>)}
                  </select>
                </div>

                {/* País */}
                <div style={{ marginBottom: 14 }}>
                  <span style={SECTION_LABEL}>País</span>
                  <select
                    value={filtro.pais}
                    onChange={e => setFiltro(prev => ({ ...prev, pais: e.target.value }))}
                    style={{ ...INPUT_STYLE, cursor: 'pointer' }}
                  >
                    <option value="">Todos</option>
                    {paisesDisponibles.map((p: string) => <option key={p} value={p}>{p}</option>)}
                  </select>
                </div>

                {/* Cuartil */}
                <div style={{ marginBottom: 14 }}>
                  <span style={SECTION_LABEL}>
                    Cuartil{filtro.cuartil.length > 0 && (
                      <span style={{ marginLeft: 4, color: '#3B82F6' }}>({filtro.cuartil.length})</span>
                    )}
                  </span>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {(cuartilesDisponibles.length > 0 ? cuartilesDisponibles : (CUARTILES_VALIDOS as readonly Cuartil[])).map(q => {
                      const active = filtro.cuartil.includes(q);
                      const colors = QUARTIL_COLORS[q] ?? { bg: 'rgba(100,116,139,0.1)', color: '#475569' };
                      return (
                        <button
                          key={q}
                          type="button"
                          onClick={() => toggleCuartil(q)}
                          style={{
                            fontSize: 12, fontWeight: 700,
                            padding: '4px 10px', borderRadius: 6,
                            cursor: 'pointer',
                            background: active ? colors.bg : 'rgba(255,255,255,0.9)',
                            color: active ? colors.color : '#64748B',
                            border: `1.5px solid ${active ? colors.color : 'rgba(203,213,225,0.6)'}`,
                          }}
                        >
                          {q}
                        </button>
                      );
                    })}
                  </div>
                  {cuartilesInvalidos.length > 0 && (
                    <p style={{ fontSize: 11, color: '#DC2626', marginTop: 4 }}>
                      Cuartil inválido: {cuartilesInvalidos.join(', ')}
                    </p>
                  )}
                </div>

                {/* Editorial */}
                <div style={{ marginBottom: 14, position: 'relative' }}>
                  <span style={SECTION_LABEL}>
                    Editorial
                    {editorialLoading && (
                      <span style={{ marginLeft: 6, color: '#94A3B8', fontWeight: 500, textTransform: 'none', letterSpacing: 0 }}>
                        buscando…
                      </span>
                    )}
                  </span>
                  <div style={{ position: 'relative' }}>
                    <FiSearch size={11} style={{ position: 'absolute', left: 8, top: '50%', transform: 'translateY(-50%)', color: '#94A3B8', pointerEvents: 'none' }} />
                    <input
                      ref={editorialInputRef}
                      type="text"
                      placeholder="Empieza a escribir..."
                      value={filtro.editorial}
                      role="combobox"
                      aria-expanded={editorialOpen}
                      aria-controls="editorial-listbox"
                      aria-autocomplete="list"
                      aria-busy={editorialLoading}
                      onChange={e => {
                        const value = e.target.value;
                        setFiltro(prev => ({ ...prev, editorial: value }));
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
                      onKeyDown={e => {
                        if (!editorialOpen) {
                          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                            setEditorialOpen(true);
                            e.preventDefault();
                          }
                          return;
                        }
                        if (e.key === 'ArrowDown') {
                          e.preventDefault();
                          setEditorialHl(i => Math.min(editorialSugerencias.length - 1, i + 1));
                        } else if (e.key === 'ArrowUp') {
                          e.preventDefault();
                          setEditorialHl(i => Math.max(0, i - 1));
                        } else if (e.key === 'Enter') {
                          const pick = editorialSugerencias[editorialHl];
                          if (pick) {
                            e.preventDefault();
                            setFiltro(prev => ({ ...prev, editorial: pick }));
                            setEditorialOpen(false);
                          }
                        } else if (e.key === 'Escape') {
                          setEditorialOpen(false);
                        }
                      }}
                      style={{ ...INPUT_STYLE, paddingLeft: 26, paddingRight: filtro.editorial ? 50 : 26 }}
                    />
                    {filtro.editorial && (
                      <button
                        type="button"
                        onClick={() => {
                          setFiltro(prev => ({ ...prev, editorial: '' }));
                          buscarEditoriales('', { immediate: true });
                          editorialInputRef.current?.focus();
                        }}
                        title="Limpiar"
                        aria-label="Limpiar editorial"
                        style={{
                          position: 'absolute', right: 22, top: '50%', transform: 'translateY(-50%)',
                          background: 'none', border: 'none', cursor: 'pointer',
                          color: '#94A3B8', padding: 2, display: 'inline-flex',
                        }}
                      >
                        <FiX size={12} />
                      </button>
                    )}
                    <FiChevronDown
                      size={12}
                      style={{
                        position: 'absolute', right: 8, top: '50%',
                        transform: `translateY(-50%) rotate(${editorialOpen ? 180 : 0}deg)`,
                        transition: 'transform 0.15s', color: '#94A3B8', pointerEvents: 'none',
                      }}
                    />
                  </div>

                  {editorialOpen && (
                    <div
                      id="editorial-listbox"
                      role="listbox"
                      ref={editorialListRef}
                      style={{
                        position: 'absolute', top: '100%', left: 0, right: 0, zIndex: 20,
                        marginTop: 4, maxHeight: 240, overflowY: 'auto',
                        background: 'white',
                        border: '1.5px solid rgba(203,213,225,0.6)',
                        borderRadius: 10,
                        boxShadow: '0 6px 16px rgba(15,23,42,0.10)',
                      }}
                    >
                      {editorialError ? (
                        <div style={{ fontSize: 12, color: '#DC2626', padding: '10px 12px' }}>
                          {editorialError}{' '}
                          <button
                            type="button"
                            onMouseDown={() => buscarEditoriales(filtro.editorial, { immediate: true })}
                            style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', color: '#3B82F6', textDecoration: 'underline', fontSize: 12 }}
                          >
                            reintentar
                          </button>
                        </div>
                      ) : editorialLoading && editorialSugerencias.length === 0 ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 4, padding: 8 }}>
                          {Array.from({ length: 4 }).map((_, i) => (
                            <div key={i} className="animate-pulse" style={{ height: 18, borderRadius: 4, background: 'rgba(203,213,225,0.4)' }} />
                          ))}
                        </div>
                      ) : editorialSugerencias.length === 0 ? (
                        <div style={{ fontSize: 12, color: '#94A3B8', padding: '10px 12px', fontStyle: 'italic' }}>
                          {editorialQueryTrim
                            ? <>Sin coincidencias — se enviará <strong style={{ color: '#475569' }}>"{editorialQueryTrim}"</strong> como búsqueda libre</>
                            : 'Sin sugerencias'}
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
                              onMouseDown={() => { setFiltro(prev => ({ ...prev, editorial: ed })); setEditorialOpen(false); }}
                              onMouseEnter={() => setEditorialHl(idx)}
                              style={{
                                fontSize: 12, color: active ? '#1E3A8A' : '#334155',
                                padding: '6px 12px', cursor: 'pointer',
                                whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                                background: active ? 'rgba(59,130,246,0.10)' : 'transparent',
                                borderLeft: active ? '2px solid #3B82F6' : '2px solid transparent',
                              }}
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
                <div style={{ marginBottom: 20 }}>
                  <span style={SECTION_LABEL}>Cobertura (año)</span>
                  <RangeSlider
                    min={COBERTURA_MIN} max={COBERTURA_MAX}
                    valueMin={filtro.cobertura_desde}
                    valueMax={filtro.cobertura_hasta}
                    onChangeMin={v => setFiltro(prev => ({ ...prev, cobertura_desde: v }))}
                    onChangeMax={v => setFiltro(prev => ({ ...prev, cobertura_hasta: v }))}
                  />
                </div>

                {/* APC range */}
                <div style={{ marginBottom: 20 }}>
                  <span style={SECTION_LABEL}>APC (USD)</span>
                  <RangeSlider
                    min={0} max={APC_MAX_LIMIT}
                    step={50}
                    valueMin={filtro.apc_min}
                    valueMax={filtro.apc_max}
                    formatLabel={v => `$${v.toLocaleString()}`}
                    onChangeMin={v => setFiltro(prev => ({ ...prev, apc_min: v }))}
                    onChangeMax={v => setFiltro(prev => ({ ...prev, apc_max: v }))}
                  />
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <button
                    onClick={aplicarFiltros}
                    disabled={loading || cuartilesInvalidos.length > 0}
                    style={{
                      width: '100%', padding: '8px 0', borderRadius: 10,
                      fontSize: 13, fontWeight: 600,
                      background: 'linear-gradient(135deg, #1E40AF 0%, #3B82F6 100%)',
                      color: 'white', border: 'none',
                      cursor: (loading || cuartilesInvalidos.length > 0) ? 'not-allowed' : 'pointer',
                      opacity: (loading || cuartilesInvalidos.length > 0) ? 0.7 : 1,
                    }}
                  >
                    {loading ? 'Buscando...' : 'Buscar'}
                  </button>
                  {activoCount > 0 && (
                    <button
                      onClick={limpiarFiltros}
                      style={{ width: '100%', padding: '6px 0', borderRadius: 10, fontSize: 12, background: 'rgba(100,116,139,0.08)', color: '#64748B', border: 'none', cursor: 'pointer' }}
                    >
                      Limpiar filtros
                    </button>
                  )}
                </div>
              </>
            )}
          </div>
        </div>

        {/* ── Results panel ──────────────────────────────────────────────── */}
        <div style={{ flex: 1, minWidth: 0 }}>
          {error && (
            <div style={{ borderRadius: 10, padding: '10px 14px', fontSize: 13, marginBottom: 12, background: 'rgba(220,38,38,0.06)', border: '1px solid rgba(220,38,38,0.15)', color: '#DC2626' }}>
              {error}
            </div>
          )}

          {loading && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="animate-pulse" style={{ height: 88, borderRadius: 14, background: 'rgba(255,255,255,0.9)', border: '1.5px solid rgba(203,213,225,0.5)' }} />
              ))}
            </div>
          )}

          {!buscado && !loading && !error && (
            <div style={{ borderRadius: 16, padding: '64px 24px', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', background: 'rgba(255,255,255,0.9)', border: '1.5px solid rgba(203,213,225,0.5)' }}>
              <div style={{ width: 48, height: 48, borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 12, background: 'rgba(30,64,175,0.06)', border: '1px solid rgba(30,64,175,0.10)' }}>
                <FiFilter size={20} style={{ color: '#CBD5E1' }} />
              </div>
              <p style={{ fontFamily: "'Fira Code', monospace", fontWeight: 700, fontSize: 14, color: '#1E3A8A', marginBottom: 4 }}>
                Configura tus filtros
              </p>
              <p style={{ fontSize: 13, color: '#94A3B8', maxWidth: 280 }}>
                Selecciona uno o más filtros y haz clic en "Buscar" para ver resultados.
              </p>
            </div>
          )}

          {!loading && buscado && chips.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6, marginBottom: 10 }}>
              <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: '#94A3B8', marginRight: 2 }}>
                Filtros activos:
              </span>
              {chips.map(chip => {
                const bg = chip.color?.bg ?? 'rgba(59,130,246,0.08)';
                const col = chip.color?.color ?? '#1E40AF';
                return (
                  <span
                    key={chip.key}
                    style={{
                      display: 'inline-flex', alignItems: 'center', gap: 4,
                      background: bg, color: col,
                      borderRadius: 999, padding: '3px 4px 3px 10px',
                      fontSize: 12, fontWeight: 600,
                      border: `1px solid ${col}22`,
                    }}
                  >
                    <span style={{ fontSize: 10, fontWeight: 700, opacity: 0.7, marginRight: 2, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                      {chip.label}:
                    </span>
                    {chip.value}
                    <button
                      type="button"
                      onClick={() => setFiltroYAplicar(chip.remove)}
                      aria-label={`Quitar filtro ${chip.label}`}
                      title="Quitar filtro"
                      style={{
                        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                        width: 18, height: 18, borderRadius: '50%',
                        background: 'rgba(255,255,255,0.5)',
                        border: 'none', cursor: 'pointer',
                        color: col, padding: 0, marginLeft: 2,
                      }}
                      onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.9)'; }}
                      onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.5)'; }}
                    >
                      <FiX size={11} />
                    </button>
                  </span>
                );
              })}
              <button
                type="button"
                onClick={limpiarFiltros}
                style={{
                  marginLeft: 4, fontSize: 11, color: '#64748B',
                  background: 'none', border: 'none', padding: '2px 6px',
                  cursor: 'pointer', textDecoration: 'underline',
                }}
              >
                Limpiar todo
              </button>
            </div>
          )}

          {!loading && buscado && (
            <>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10, gap: 10, flexWrap: 'wrap' }}>
                <p style={{ fontSize: 13, color: '#475569' }}>
                  <span style={{ fontWeight: 600, color: '#1E3A8A' }}>
                    {total.toLocaleString()}{resultados.length >= limit ? '+' : ''}
                  </span>
                  {' '}revista{total !== 1 ? 's' : ''} encontrada{total !== 1 ? 's' : ''}
                </p>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  {totalPaginas > 1 && (
                    <p style={{ fontSize: 12, color: '#94A3B8' }}>Página {pagina} de {totalPaginas}</p>
                  )}
                  <button
                    type="button"
                    onClick={exportarExcel}
                    disabled={chips.length === 0 || exportando}
                    title={
                      chips.length === 0
                        ? 'Aplica al menos un filtro para exportar'
                        : exportFiltrosIgnorados.length > 0
                          ? `Algunos filtros se omitirán: ${exportFiltrosIgnorados.join(', ')}`
                          : 'Exportar resultados a Excel (.xlsx)'
                    }
                    style={{
                      display: 'inline-flex', alignItems: 'center', gap: 6,
                      padding: '6px 12px', borderRadius: 8,
                      fontSize: 12, fontWeight: 600,
                      background: (chips.length === 0 || exportando) ? 'rgba(203,213,225,0.4)' : 'linear-gradient(135deg, #047857 0%, #10B981 100%)',
                      color: (chips.length === 0 || exportando) ? '#94A3B8' : 'white',
                      border: 'none',
                      cursor: (chips.length === 0 || exportando) ? 'not-allowed' : 'pointer',
                      boxShadow: (chips.length === 0 || exportando) ? 'none' : '0 2px 8px rgba(5,150,105,0.25)',
                    }}
                  >
                    {exportando ? (
                      <>
                        <span
                          aria-hidden="true"
                          style={{
                            width: 12, height: 12, borderRadius: '50%',
                            border: '2px solid rgba(255,255,255,0.4)',
                            borderTopColor: 'white',
                            display: 'inline-block',
                            animation: 'rv-spin 0.7s linear infinite',
                          }}
                        />
                        Generando archivo…
                      </>
                    ) : (
                      <>
                        <FiDownload size={13} />
                        Exportar a Excel
                      </>
                    )}
                  </button>
                </div>
              </div>

              {exportando && exportSlow && (
                <p style={{ fontSize: 11, color: '#92400E', background: 'rgba(245,158,11,0.10)', border: '1px solid rgba(245,158,11,0.25)', borderRadius: 8, padding: '6px 10px', marginBottom: 10 }}>
                  Esto puede tardar unos segundos…
                </p>
              )}

              {!exportando && exportFiltrosIgnorados.length > 0 && chips.length > 0 && (
                <p style={{ fontSize: 11, color: '#64748B', marginBottom: 10 }}>
                  <strong style={{ color: '#475569' }}>Nota:</strong>{' '}
                  el Excel no aplicará: {exportFiltrosIgnorados.join(', ')}.
                </p>
              )}

              {resultados.length === 0 ? (
                <div style={{ borderRadius: 16, padding: '48px 24px', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', background: 'rgba(255,255,255,0.9)', border: '1.5px solid rgba(203,213,225,0.5)' }}>
                  <p style={{ fontWeight: 600, fontSize: 13, color: '#475569', marginBottom: 4 }}>Sin resultados</p>
                  <p style={{ fontSize: 12, color: '#94A3B8' }}>Prueba ajustando los filtros.</p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {resultados.map((r, i) => {
                    const issn = getIssn(r);
                    return (
                      <ResultCard
                        key={issn ? `issn-${issn}` : `idx-${i}`}
                        revista={r}
                        onClick={() => { if (issn) { savedScroll.current = window.scrollY; setSelectedIssn(issn); } }}
                        filtroAplicado={filtroAplicado}
                      />
                    );
                  })}
                </div>
              )}

              {(offset > 0 || resultados.length >= limit) && (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, marginTop: 20 }}>
                  {offset > 0 && (
                    <button
                      onClick={() => irPagina(Math.max(0, offset - limit))}
                      style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '6px 14px', borderRadius: 8, fontSize: 13, background: 'rgba(255,255,255,0.9)', border: '1.5px solid rgba(203,213,225,0.6)', color: '#1E40AF', cursor: 'pointer' }}
                    >
                      <FiChevronLeft size={14} /> Anterior
                    </button>
                  )}
                  <span style={{ fontSize: 12, color: '#94A3B8' }}>Página {pagina}</span>
                  {resultados.length >= limit && (
                    <button
                      onClick={() => irPagina(offset + limit)}
                      style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '6px 14px', borderRadius: 8, fontSize: 13, background: 'rgba(255,255,255,0.9)', border: '1.5px solid rgba(203,213,225,0.6)', color: '#1E40AF', cursor: 'pointer' }}
                    >
                      Siguiente <FiChevronRight size={14} />
                    </button>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </>
  );
}
