import { useState, useMemo } from 'react';
import {
  FiSearch, FiArrowLeft, FiChevronLeft, FiChevronRight,
  FiFilter, FiRefreshCw,
} from 'react-icons/fi';
import RevistaDetail from './RevistaDetail';
import {
  useRevistaFiltro,
  COBERTURA_MIN, COBERTURA_MAX, APC_MAX_LIMIT,
} from '../../hooks/useRevistaFiltro';

function capitalize(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
import type { RevistaFiltroItem } from '../../types';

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
`;

const FRECUENCIAS = [
  'Mensual', 'Bimestral', 'Trimestral', 'Cuatrimestral',
  'Semestral', 'Anual', 'Irregular', 'Frecuencia continua',
];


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

function OABadge({ value }: { value?: boolean }) {
  if (value === undefined || value === null) return null;
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center',
      padding: '2px 8px', borderRadius: 999, fontSize: 11, fontWeight: 600,
      background: value ? 'rgba(22,163,74,0.1)' : 'rgba(100,116,139,0.1)',
      color:      value ? '#16A34A'              : '#64748B',
    }}>
      {value ? 'Open Access' : 'Cerrado'}
    </span>
  );
}

// ── Result card ───────────────────────────────────────────────────────────────
function ResultCard({ revista, onClick }: { revista: RevistaFiltroItem; onClick: () => void }) {
  const issn  = getIssn(revista);
  const areas = Array.isArray(revista.areas_tematicas) ? revista.areas_tematicas : [];

  return (
    <div
      onClick={issn ? onClick : undefined}
      style={{
        background: 'rgba(255,255,255,0.9)',
        border: '1.5px solid rgba(203,213,225,0.5)',
        borderRadius: 14, padding: '14px 16px',
        boxShadow: '0 1px 4px rgba(15,23,42,0.04)',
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
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8, marginBottom: 8 }}>
        <span style={{ fontWeight: 600, fontSize: 13, color: '#1E3A8A', lineHeight: 1.35 }}>
          {revista.titulo}
        </span>
        {(revista.match_count ?? 0) > 0 && (
          <span style={{ flexShrink: 0, padding: '2px 8px', borderRadius: 999, fontSize: 11, fontWeight: 700, background: 'rgba(245,158,11,0.12)', color: '#D97706' }}>
            {revista.match_count} área{revista.match_count !== 1 ? 's' : ''}
          </span>
        )}
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6, marginBottom: areas.length ? 8 : 0 }}>
        {issn && <span style={{ fontSize: 11, fontFamily: 'monospace', color: '#64748B' }}>ISSN {issn}</span>}
        {revista.tipo && (
          <span style={{ padding: '2px 8px', borderRadius: 999, fontSize: 11, background: 'rgba(30,64,175,0.07)', color: '#1E40AF' }}>
            {revista.tipo}
          </span>
        )}
        <OABadge value={revista.open_access} />
        {(revista.pais || revista.editorial) && (
          <span style={{ fontSize: 11, color: '#64748B' }}>
            {[revista.editorial, revista.pais].filter(Boolean).join(' · ')}
          </span>
        )}
        {!issn && <span style={{ fontSize: 11, color: '#D97706' }}>Sin ISSN</span>}
      </div>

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
  );
}

// ── Main component ────────────────────────────────────────────────────────────
export default function RevistaAdvancedFilter() {
  const {
    areasDisponibles, loadingAreas, errorAreas, cargarAreas,
    tiposDisponibles,
    filtro, setFiltro,
    resultados, total, offset, limit,
    loading, error, buscado,
    aplicarFiltros, limpiarFiltros, irPagina,
  } = useRevistaFiltro();

  const [selectedIssn,   setSelectedIssn]   = useState<string | null>(null);
  const [areaBusqueda,   setAreaBusqueda]   = useState('');
  const [panelColapsado, setPanelColapsado] = useState(false);

  const areasFiltradas = useMemo(
    () => areasDisponibles.filter(a =>
      a.nombre.toLowerCase().includes(areaBusqueda.toLowerCase())
    ),
    [areasDisponibles, areaBusqueda]
  );

  function toggleArea(id: string) {
    setFiltro(prev => ({
      ...prev,
      areas: prev.areas.includes(id)
        ? prev.areas.filter(a => a !== id)
        : [...prev.areas, id],
    }));
  }

  const coberturaActiva = filtro.cobertura_desde > COBERTURA_MIN || filtro.cobertura_hasta < COBERTURA_MAX;
  const apcActivo       = filtro.apc_min > 0 || filtro.apc_max < APC_MAX_LIMIT;

  const activoCount = [
    filtro.areas.length > 0,
    !!filtro.tipo,
    filtro.open_access !== null,
    !!filtro.frecuencia,
    coberturaActiva,
    apcActivo,
  ].filter(Boolean).length;

  const pagina       = Math.floor(offset / limit) + 1;
  const totalPaginas = Math.max(1, Math.ceil(total / limit));

  // ── Detail view ──────────────────────────────────────────────────────────────
  if (selectedIssn) {
    return (
      <div className="space-y-4">
        <style>{RANGE_STYLES}</style>
        <button
          onClick={() => setSelectedIssn(null)}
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
      <div style={{ display: 'flex', gap: 18, alignItems: 'flex-start' }}>

        {/* ── Filter panel ──────────────────────────────────────────────── */}
        <div style={{ width: panelColapsado ? 40 : 272, flexShrink: 0, transition: 'width 0.2s ease', overflow: 'hidden' }}>
          <div style={{
            background: 'rgba(255,255,255,0.9)',
            border: '1.5px solid rgba(203,213,225,0.5)',
            borderRadius: 16,
            boxShadow: '0 2px 8px rgba(15,23,42,0.06)',
            padding: panelColapsado ? '12px 8px' : 16,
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
                <div style={{ marginBottom: 20 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                    <span style={{ ...SECTION_LABEL, marginBottom: 0 }}>
                      Áreas temáticas{filtro.areas.length > 0 && (
                        <span style={{ marginLeft: 4, color: '#3B82F6' }}>({filtro.areas.length})</span>
                      )}
                    </span>
                    {errorAreas && (
                      <button onClick={cargarAreas} title="Reintentar" style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#3B82F6', padding: 0 }}>
                        <FiRefreshCw size={11} />
                      </button>
                    )}
                  </div>

                  {loadingAreas && <p style={{ fontSize: 12, color: '#94A3B8' }}>Cargando áreas...</p>}

                  {errorAreas && !loadingAreas && (
                    <p style={{ fontSize: 12, color: '#DC2626' }}>
                      {errorAreas} —{' '}
                      <button onClick={cargarAreas} style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', color: '#3B82F6', fontSize: 12, textDecoration: 'underline' }}>
                        reintentar
                      </button>
                    </p>
                  )}

                  {!loadingAreas && !errorAreas && (
                    <>
                      {areasDisponibles.length > 8 && (
                        <div style={{ position: 'relative', marginBottom: 6 }}>
                          <FiSearch size={11} style={{ position: 'absolute', left: 8, top: '50%', transform: 'translateY(-50%)', color: '#94A3B8' }} />
                          <input
                            type="text" placeholder="Buscar área..."
                            value={areaBusqueda}
                            onChange={e => setAreaBusqueda(e.target.value)}
                            style={{ ...INPUT_STYLE, paddingLeft: 26, fontSize: 12 }}
                          />
                        </div>
                      )}
                      <div style={{ maxHeight: 220, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 2 }}>
                        {areasFiltradas.length === 0
                          ? <span style={{ fontSize: 12, color: '#94A3B8' }}>Sin resultados</span>
                          : areasFiltradas.map(area => (
                            <label
                              key={area.id}
                              style={{
                                display: 'flex', alignItems: 'center', gap: 8,
                                fontSize: 12, cursor: 'pointer',
                                padding: '4px 6px', borderRadius: 6,
                                color:      filtro.areas.includes(area.id) ? '#1E40AF' : '#475569',
                                background: filtro.areas.includes(area.id) ? 'rgba(59,130,246,0.06)' : 'transparent',
                              }}
                            >
                              <input
                                type="checkbox"
                                checked={filtro.areas.includes(area.id)}
                                onChange={() => toggleArea(area.id)}
                                style={{ accentColor: '#3B82F6', flexShrink: 0 }}
                              />
                              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{area.nombre}</span>
                            </label>
                          ))
                        }
                      </div>
                      {filtro.areas.length > 0 && (
                        <button
                          onClick={() => setFiltro(prev => ({ ...prev, areas: [] }))}
                          style={{ marginTop: 4, fontSize: 11, color: '#94A3B8', background: 'none', border: 'none', padding: 0, cursor: 'pointer' }}
                        >
                          Limpiar selección
                        </button>
                      )}
                    </>
                  )}
                </div>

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
                    {FRECUENCIAS.map(f => <option key={f} value={f}>{f}</option>)}
                  </select>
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
                    disabled={loading}
                    style={{
                      width: '100%', padding: '8px 0', borderRadius: 10,
                      fontSize: 13, fontWeight: 600,
                      background: 'linear-gradient(135deg, #1E40AF 0%, #3B82F6 100%)',
                      color: 'white', border: 'none',
                      cursor: loading ? 'not-allowed' : 'pointer',
                      opacity: loading ? 0.7 : 1,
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

          {!loading && buscado && (
            <>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
                <p style={{ fontSize: 13, color: '#475569' }}>
                  <span style={{ fontWeight: 600, color: '#1E3A8A' }}>
                    {total.toLocaleString()}{resultados.length >= limit ? '+' : ''}
                  </span>
                  {' '}revista{total !== 1 ? 's' : ''} encontrada{total !== 1 ? 's' : ''}
                </p>
                {totalPaginas > 1 && (
                  <p style={{ fontSize: 12, color: '#94A3B8' }}>Página {pagina} de {totalPaginas}</p>
                )}
              </div>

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
                        onClick={() => issn && setSelectedIssn(issn)}
                      />
                    );
                  })}
                </div>
              )}

              {(offset > 0 || resultados.length >= limit) && (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, marginTop: 20 }}>
                  <button
                    onClick={() => irPagina(Math.max(0, offset - limit))}
                    disabled={offset === 0}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '6px 14px', borderRadius: 8, fontSize: 13, background: 'rgba(255,255,255,0.9)', border: '1.5px solid rgba(203,213,225,0.6)', color: offset === 0 ? '#CBD5E1' : '#1E40AF', cursor: offset === 0 ? 'not-allowed' : 'pointer', opacity: offset === 0 ? 0.5 : 1 }}
                  >
                    <FiChevronLeft size={14} /> Anterior
                  </button>
                  <span style={{ fontSize: 12, color: '#94A3B8' }}>{pagina} / {totalPaginas}</span>
                  <button
                    onClick={() => irPagina(offset + limit)}
                    disabled={resultados.length < limit}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '6px 14px', borderRadius: 8, fontSize: 13, background: 'rgba(255,255,255,0.9)', border: '1.5px solid rgba(203,213,225,0.6)', color: offset + limit >= total ? '#CBD5E1' : '#1E40AF', cursor: offset + limit >= total ? 'not-allowed' : 'pointer', opacity: offset + limit >= total ? 0.5 : 1 }}
                  >
                    Siguiente <FiChevronRight size={14} />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </>
  );
}
