import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FiX, FiBookOpen, FiFilter, FiSearch } from 'react-icons/fi';
import RevistaDetail from '../components/sections/RevistaDetail';
import { RevistaSearchInput, extractIssn } from '../components/sections/RevistaSearchInput';
import RevistaAdvancedFilter from '../components/sections/RevistaAdvancedFilter';
import type { RevistaSearchItem } from '../types';

const ANIM_STYLE = `
@keyframes cardIn {
  from { opacity: 0; transform: translateY(10px); }
  to   { opacity: 1; transform: translateY(0); }
}
.card-in { animation: cardIn 0.28s ease both; }
`;

const TABS = [
  { key: 'buscar',  label: 'Buscar',           Icon: FiSearch },
  { key: 'filtrar', label: 'Filtro avanzado',   Icon: FiFilter },
] as const;

type Modo = typeof TABS[number]['key'];

export default function JournalsList() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [modo, setModo] = useState<Modo>('buscar');

  const issnParam  = searchParams.get('issn') ?? '';
  const anioParam  = searchParams.get('anio');
  const anioValue  = anioParam ? parseInt(anioParam, 10) : undefined;

  const [anioInput,   setAnioInput]   = useState(anioParam ?? '');
  const [noIssnItem,  setNoIssnItem]  = useState<RevistaSearchItem | null>(null);

  useEffect(() => {
    setAnioInput(anioParam ?? '');
  }, [anioParam]);

  function handleSelect(revista: RevistaSearchItem) {
    const issn = extractIssn(revista);
    if (!issn) {
      setNoIssnItem(revista);
      setSearchParams({}, { replace: true });
      return;
    }
    setNoIssnItem(null);
    const params: Record<string, string> = { issn };
    const anioNum = parseInt(anioInput, 10);
    if (anioInput && !isNaN(anioNum)) params.anio = String(anioNum);
    setSearchParams(params, { replace: true });
  }

  function handleClear() {
    setAnioInput('');
    setNoIssnItem(null);
    setSearchParams({}, { replace: true });
  }

  return (
    <>
      <style>{ANIM_STYLE}</style>
      <div className="space-y-6">

        {/* ── Page header ─────────────────────────────────────────────────── */}
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{ background: 'linear-gradient(135deg, #1E40AF 0%, #3B82F6 100%)', boxShadow: '0 4px 12px rgba(30,64,175,0.3)' }}
          >
            <FiBookOpen size={18} className="text-white" />
          </div>
          <div>
            <h1
              className="text-2xl font-bold tracking-tight"
              style={{ fontFamily: "'Fira Code', monospace", color: '#1E3A8A' }}
            >
              Revistas
            </h1>
            <p className="text-sm mt-0.5" style={{ color: '#94A3B8' }}>
              Busca revistas académicas y consulta sus métricas
            </p>
          </div>
        </div>

        {/* ── Mode tabs ───────────────────────────────────────────────────── */}
        <div
          style={{
            display: 'inline-flex', gap: 4, padding: 4,
            borderRadius: 12, background: 'rgba(203,213,225,0.2)',
          }}
        >
          {TABS.map(({ key, label, Icon }) => (
            <button
              key={key}
              onClick={() => setModo(key)}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: 6,
                padding: '7px 16px', borderRadius: 8, fontSize: 13, fontWeight: 500,
                border: 'none', cursor: 'pointer',
                background: modo === key ? 'white' : 'transparent',
                color: modo === key ? '#1E40AF' : '#64748B',
                boxShadow: modo === key ? '0 1px 4px rgba(15,23,42,0.08)' : 'none',
                transition: 'all 0.15s',
              }}
            >
              <Icon size={13} />
              {label}
            </button>
          ))}
        </div>

        {/* ── Buscar mode ─────────────────────────────────────────────────── */}
        {modo === 'buscar' && (
          <>
            <div className="flex flex-col gap-3">
              <RevistaSearchInput onSelect={handleSelect} />

              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  <label className="text-xs whitespace-nowrap" style={{ color: '#94A3B8' }}>Año (opcional)</label>
                  <input
                    type="number"
                    value={anioInput}
                    onChange={e => setAnioInput(e.target.value)}
                    onKeyDown={e => {
                      if (e.key === 'Enter' && issnParam) {
                        const params: Record<string, string> = { issn: issnParam };
                        const anioNum = parseInt(anioInput, 10);
                        if (anioInput && !isNaN(anioNum)) params.anio = String(anioNum);
                        setSearchParams(params, { replace: true });
                      }
                    }}
                    placeholder="ej. 2023"
                    min={1900}
                    max={new Date().getFullYear()}
                    className="w-28 px-3 py-1.5 text-sm rounded-lg outline-none"
                    style={{ background: 'rgba(255,255,255,0.9)', border: '1.5px solid rgba(203,213,225,0.6)', color: '#0F172A' }}
                    onFocus={e => { e.currentTarget.style.border = '1.5px solid rgba(59,130,246,0.5)'; }}
                    onBlur={e =>  { e.currentTarget.style.border = '1.5px solid rgba(203,213,225,0.6)'; }}
                  />
                </div>

                {issnParam && (
                  <button
                    onClick={handleClear}
                    className="inline-flex items-center gap-1 text-xs cursor-pointer hover:opacity-70 transition-opacity"
                    style={{ color: '#94A3B8', background: 'none', border: 'none', padding: 0 }}
                  >
                    <FiX size={12} />
                    Limpiar
                  </button>
                )}

                {noIssnItem && (
                  <p className="text-xs flex items-center gap-1" style={{ color: '#D97706' }}>
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>
                    Esta publicación no tiene ISSN registrado — no se pueden consultar métricas
                  </p>
                )}
              </div>
            </div>

            {issnParam ? (
              <div className="card-in">
                <RevistaDetail issn={issnParam} anio={anioValue} />
              </div>
            ) : noIssnItem ? (
              <div
                className="rounded-2xl p-6 card-in"
                style={{ background: 'rgba(255,255,255,0.9)', border: '1px solid rgba(203,213,225,0.6)', boxShadow: '0 2px 12px rgba(15,23,42,0.06)' }}
              >
                <h2 className="text-lg font-bold mb-3" style={{ color: '#1E3A8A' }}>{noIssnItem.titulo}</h2>
                <div className="flex flex-col gap-1.5 text-sm" style={{ color: '#475569' }}>
                  {noIssnItem.editorial && <span><strong>Editorial:</strong> {noIssnItem.editorial}</span>}
                  {noIssnItem.pais      && <span><strong>País:</strong> {noIssnItem.pais}</span>}
                  {noIssnItem.areas_tematicas && (
                    <span>
                      <strong>Áreas temáticas:</strong>{' '}
                      {Array.isArray(noIssnItem.areas_tematicas)
                        ? noIssnItem.areas_tematicas.join(', ')
                        : noIssnItem.areas_tematicas}
                    </span>
                  )}
                </div>
                <p className="mt-4 text-xs" style={{ color: '#D97706' }}>
                  Sin ISSN registrado — no hay métricas disponibles para esta publicación.
                </p>
              </div>
            ) : (
              <div
                className="rounded-2xl py-20 flex flex-col items-center text-center card-in"
                style={{ background: 'rgba(255,255,255,0.9)', border: '1px solid rgba(203,213,225,0.6)', boxShadow: '0 2px 12px rgba(15,23,42,0.06)' }}
              >
                <div
                  className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4"
                  style={{ background: 'rgba(30,64,175,0.06)', border: '1px solid rgba(30,64,175,0.10)' }}
                >
                  <FiBookOpen size={30} style={{ color: '#CBD5E1' }} />
                </div>
                <h2
                  className="text-lg font-bold mb-1"
                  style={{ color: '#1E3A8A', fontFamily: "'Fira Code', monospace" }}
                >
                  Busca una revista
                </h2>
                <p className="text-sm max-w-xs" style={{ color: '#94A3B8' }}>
                  Busca por título o ISSN y selecciona una revista para ver sus métricas y cuartiles.
                </p>
              </div>
            )}
          </>
        )}

        {/* ── Filtro avanzado mode ─────────────────────────────────────────── */}
        {modo === 'filtrar' && (
          <div className="card-in">
            <RevistaAdvancedFilter />
          </div>
        )}

      </div>
    </>
  );
}
