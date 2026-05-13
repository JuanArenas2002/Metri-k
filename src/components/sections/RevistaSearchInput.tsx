import { useRef, useEffect, useState } from 'react';
import { useRevistaSearch } from '../../hooks/useRevistaSearch';
import type { RevistaSearchItem } from '../../types';

interface RevistaSearchInputProps {
  onSelect: (revista: RevistaSearchItem) => void;
}

function isIssnLike(value: string): boolean {
  return /^\d{4}-?\d{3}[\dXx]$/.test(value.trim());
}

function validIssn(v?: string): string {
  if (!v) return '';
  const t = v.trim();
  return t === '-' || t.toLowerCase() === 'n/a' || t === '' ? '' : t;
}

export function extractIssn(r: { issn_print?: string; eissn?: string }): string {
  return validIssn(r.issn_print) || validIssn(r.eissn) || '';
}

export const RevistaSearchInput = ({ onSelect }: RevistaSearchInputProps) => {
  const { query, setQuery, resultados, loading, error, select } = useRevistaSearch();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const showDropdown = open && (loading || !!error || resultados.length > 0 || (query.length >= 3 && !loading && !error));

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const commitSelect = (revista: RevistaSearchItem) => {
    select(revista);
    setOpen(false);
    onSelect(revista);
  };

  const handleChange = (v: string) => {
    setQuery(v);
    setOpen(true);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== 'Enter') return;
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;

    if (isIssnLike(trimmed)) {
      commitSelect({ source_id: trimmed, titulo: trimmed, issn_print: trimmed });
      return;
    }

    const first = resultados.find(r => extractIssn(r)) ?? resultados[0];
    if (first) commitSelect(first);
  };

  const handleClear = () => {
    setQuery('');
    setOpen(false);
    inputRef.current?.focus();
  };

  const secondaryLine = (r: RevistaSearchItem) => {
    const parts = [r.issn_print || r.eissn, r.pais].filter(Boolean);
    return parts.join(' · ');
  };

  return (
    <div ref={containerRef} style={{ position: 'relative', width: '100%' }}>
      {/* ── Input ── */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          background: 'white',
          border: open ? '2px solid rgba(59,130,246,0.5)' : '2px solid rgba(203,213,225,0.8)',
          borderRadius: '9999px',
          padding: '0 1.25rem',
          height: '3.25rem',
          boxShadow: open
            ? '0 4px 20px rgba(30,64,175,0.12)'
            : '0 2px 12px rgba(15,23,42,0.08)',
          transition: 'border-color 0.15s, box-shadow 0.15s',
        }}
      >
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={e => handleChange(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => { if (query.length >= 3) setOpen(true); }}
          placeholder="Título o ISSN de la revista"
          style={{
            flex: 1,
            border: 'none',
            outline: 'none',
            background: 'transparent',
            fontSize: '0.9375rem',
            color: '#0F172A',
            fontFamily: "'Fira Sans', sans-serif",
          }}
        />

        {loading && (
          <span style={{ fontSize: '0.75rem', color: '#94A3B8', marginRight: '0.5rem', whiteSpace: 'nowrap' }}>
            Buscando...
          </span>
        )}

        {!loading && query.length > 0 && (
          <button
            onClick={handleClear}
            style={{ display: 'flex', alignItems: 'center', background: 'none', border: 'none', cursor: 'pointer', padding: '0.25rem', color: '#CBD5E1', marginRight: '0.25rem' }}
            aria-label="Limpiar"
            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.color = '#64748B'; }}
            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.color = '#CBD5E1'; }}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18M6 6l12 12"/></svg>
          </button>
        )}

        {/* Search icon right side */}
        <div
          style={{
            width: '2.25rem',
            height: '2.25rem',
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #1E40AF 0%, #3B82F6 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            cursor: 'pointer',
            boxShadow: '0 2px 8px rgba(30,64,175,0.3)',
          }}
          onClick={() => {
            const trimmed = query.trim();
            if (!trimmed) return;
            if (isIssnLike(trimmed)) {
              commitSelect({ source_id: trimmed, titulo: trimmed, issn_print: trimmed });
            } else {
              const first = resultados.find(r => extractIssn(r)) ?? resultados[0];
              if (first) commitSelect(first);
            }
          }}
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
        </div>
      </div>

      {/* ── Dropdown ── */}
      {showDropdown && (
        <div
          style={{
            position: 'absolute',
            top: 'calc(100% + 0.5rem)',
            left: 0,
            right: 0,
            zIndex: 50,
            background: 'white',
            border: '1px solid rgba(203,213,225,0.8)',
            borderRadius: '1rem',
            boxShadow: '0 12px 32px rgba(15,23,42,0.12)',
            overflow: 'hidden',
            maxHeight: '18rem',
            overflowY: 'auto',
          }}
        >
          {error && (
            <div style={{ padding: '0.75rem 1.25rem', fontSize: '0.875rem', color: '#DC2626', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/></svg>
              {error}
            </div>
          )}

          {!loading && !error && resultados.length === 0 && query.length >= 3 && (
            <div style={{ padding: '0.875rem 1.25rem', fontSize: '0.875rem', color: '#94A3B8', textAlign: 'center' }}>
              No se encontraron resultados
            </div>
          )}

          {!error && resultados.map((r) => {
            const hasIssn = !!extractIssn(r);
            return (
              <button
                key={r.source_id}
                onMouseDown={e => e.preventDefault()}
                onClick={() => commitSelect(r)}
                style={{
                  display: 'block',
                  width: '100%',
                  textAlign: 'left',
                  background: 'none',
                  border: 'none',
                  borderBottom: '1px solid rgba(203,213,225,0.5)',
                  padding: '0.625rem 1.25rem',
                  cursor: hasIssn ? 'pointer' : 'default',
                  transition: 'background 0.1s',
                  fontFamily: "'Fira Sans', sans-serif",
                  opacity: hasIssn ? 1 : 0.5,
                }}
                onMouseEnter={e => { if (hasIssn) (e.currentTarget as HTMLButtonElement).style.background = '#F8FAFC'; }}
                onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = 'none'; }}
              >
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem' }}>
                  <div style={{ fontSize: '0.9rem', fontWeight: 500, color: '#0F172A', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', flex: 1, minWidth: 0 }}>
                    {r.titulo}
                  </div>
                  {!hasIssn && (
                    <span style={{ fontSize: '0.6875rem', color: '#D97706', whiteSpace: 'nowrap', flexShrink: 0 }}>
                      sin ISSN
                    </span>
                  )}
                </div>
                {secondaryLine(r) && (
                  <div style={{ fontSize: '0.8rem', color: '#94A3B8', marginTop: '0.1rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {secondaryLine(r)}
                  </div>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default RevistaSearchInput;
