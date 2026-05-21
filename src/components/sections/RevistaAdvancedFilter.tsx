import { useState, useMemo } from 'react';
import {
  FiSearch, FiArrowLeft, FiChevronLeft, FiChevronRight,
  FiFilter, FiRefreshCw,
} from 'react-icons/fi';
import ReactCountryFlag from 'react-country-flag';
import openAccessLogo  from '../../assets/open-access.svg';
import closedAccessLogo from '../../assets/closed-access.svg';
import RevistaDetail from './RevistaDetail';
import {
  useRevistaFiltro,
  COBERTURA_MIN, COBERTURA_MAX, APC_MAX_LIMIT,
} from '../../hooks/useRevistaFiltro';
import type { FiltroState } from '../../hooks/useRevistaFiltro';
import type { RevistaFiltroItem } from '../../types';

function capitalize(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

const PAIS_ISO2: Record<string, string> = {
  // A
  'Afghanistan':'AF','Albania':'AL','Algeria':'DZ','Andorra':'AD','Angola':'AO',
  'Antigua and Barbuda':'AG','Argentina':'AR','Armenia':'AM','Australia':'AU',
  'Austria':'AT','Azerbaijan':'AZ',
  // B
  'Bahamas':'BS','Bahrain':'BH','Bangladesh':'BD','Barbados':'BB','Belarus':'BY',
  'Belgium':'BE','Belize':'BZ','Benin':'BJ','Bhutan':'BT','Bolivia':'BO',
  'Bosnia and Herzegovina':'BA','Bosnia Herzegovina':'BA','Botswana':'BW',
  'Brazil':'BR','Brunei':'BN','Brunei Darussalam':'BN','Bulgaria':'BG',
  'Burkina Faso':'BF','Burundi':'BI',
  // C
  'Cabo Verde':'CV','Cambodia':'KH','Cameroon':'CM','Canada':'CA',
  'Cape Verde':'CV','Central African Republic':'CF','Chad':'TD','Chile':'CL',
  'China':'CN','Colombia':'CO','Comoros':'KM','Congo':'CG',
  'Democratic Republic of the Congo':'CD','Costa Rica':'CR','Croatia':'HR',
  'Cuba':'CU','Cyprus':'CY','Czech Republic':'CZ','Czechia':'CZ',
  // D
  'Denmark':'DK','Djibouti':'DJ','Dominican Republic':'DO',
  // E
  'Ecuador':'EC','Egypt':'EG','El Salvador':'SV','Equatorial Guinea':'GQ',
  'Eritrea':'ER','Estonia':'EE','Eswatini':'SZ','Ethiopia':'ET',
  // F
  'Fiji':'FJ','Finland':'FI','France':'FR','French Guiana':'GF',
  // G
  'Gabon':'GA','Gambia':'GM','Georgia':'GE','Germany':'DE','Ghana':'GH',
  'Greece':'GR','Guatemala':'GT','Guinea':'GN','Guinea-Bissau':'GW',
  'Guyana':'GY',
  // H
  'Haiti':'HT','Honduras':'HN','Hong Kong':'HK','Hungary':'HU',
  // I
  'Iceland':'IS','India':'IN','Indonesia':'ID','Iran':'IR','Iraq':'IQ',
  'Ireland':'IE','Israel':'IL','Italy':'IT','Ivory Coast':'CI',
  "Côte d'Ivoire":'CI',
  // J
  'Jamaica':'JM','Japan':'JP','Jordan':'JO',
  // K
  'Kazakhstan':'KZ','Kenya':'KE','Kosovo':'XK','Kuwait':'KW','Kyrgyzstan':'KG',
  // L
  'Laos':'LA','Latvia':'LV','Lebanon':'LB','Lesotho':'LS','Liberia':'LR',
  'Libya':'LY','Liechtenstein':'LI','Lithuania':'LT','Luxembourg':'LU',
  // M
  'Macau':'MO','Macao':'MO','Madagascar':'MG','Malawi':'MW','Malaysia':'MY',
  'Maldives':'MV','Mali':'ML','Malta':'MT','Mauritania':'MR','Mauritius':'MU',
  'Mexico':'MX','Moldova':'MD','Monaco':'MC','Mongolia':'MN','Montenegro':'ME',
  'Morocco':'MA','Mozambique':'MZ','Myanmar':'MM',
  // N
  'Namibia':'NA','Nepal':'NP','Netherlands':'NL','New Caledonia':'NC',
  'New Zealand':'NZ','Nicaragua':'NI','Niger':'NE','Nigeria':'NG',
  'North Korea':'KP','North Macedonia':'MK','Macedonia':'MK',
  'Republic of Macedonia':'MK','Norway':'NO',
  "Democratic People's Republic of Korea":'KP',
  // O
  'Oman':'OM',
  // P
  'Pakistan':'PK','Palestine':'PS','Palestinian Territory':'PS',
  'Panama':'PA','Papua New Guinea':'PG','Paraguay':'PY','Peru':'PE',
  'Philippines':'PH','Poland':'PL','Portugal':'PT','Puerto Rico':'PR',
  // Q
  'Qatar':'QA',
  // R
  'Romania':'RO','Russia':'RU','Rwanda':'RW',
  // S
  'Saudi Arabia':'SA','Senegal':'SN','Serbia':'RS','Sierra Leone':'SL',
  'Singapore':'SG','Slovakia':'SK','Slovenia':'SI','Somalia':'SO',
  'South Africa':'ZA','South Korea':'KR','South Sudan':'SS','Spain':'ES',
  'Sri Lanka':'LK','Sudan':'SD','Suriname':'SR','Swaziland':'SZ',
  'Sweden':'SE','Switzerland':'CH','Syria':'SY',
  // T
  'Taiwan':'TW','Tajikistan':'TJ','Tanzania':'TZ','Thailand':'TH',
  'Timor-Leste':'TL','East Timor':'TL','Togo':'TG','Trinidad and Tobago':'TT',
  'Tunisia':'TN','Turkey':'TR','Turkmenistan':'TM',
  // U
  'Uganda':'UG','Ukraine':'UA','United Arab Emirates':'AE',
  'United Kingdom':'GB','Scotland':'GB','Wales':'GB','Northern Ireland':'GB',
  'United States':'US','Uruguay':'UY','Uzbekistan':'UZ',
  // V
  'Vatican City State':'VA','Holy See':'VA','Venezuela':'VE',
  'Viet Nam':'VN','Vietnam':'VN',
  // Y Z
  'Yemen':'YE','Zambia':'ZM','Zimbabwe':'ZW',
};

function getPaisIso2(revista: RevistaFiltroItem): string | null {
  if (revista.pais) {
    const code = PAIS_ISO2[revista.pais];
    if (code) return code;
  }
  return revista.pais_iso2 ?? null;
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
    areasDisponibles, loadingAreas, errorAreas, cargarAreas,
    tiposDisponibles, frecuenciasDisponibles, paisesDisponibles,
    filtro, setFiltro, filtroAplicado,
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
    !!filtro.pais,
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
