import { useRef, useEffect, useState } from 'react';
import { FiSearch, FiX, FiAlertCircle } from 'react-icons/fi';
import { Input, Button, Spinner } from '@juanarenas31/metrik-ui';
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

  const showDropdown =
    open && (loading || !!error || resultados.length > 0 || (query.length >= 3 && !loading && !error));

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

  const triggerSearch = () => {
    const trimmed = query.trim();
    if (!trimmed) return;
    if (isIssnLike(trimmed)) {
      commitSelect({ source_id: trimmed, titulo: trimmed, issn_print: trimmed });
      return;
    }
    const first = resultados.find((r) => extractIssn(r)) ?? resultados[0];
    if (first) commitSelect(first);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== 'Enter') return;
    e.preventDefault();
    triggerSearch();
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
    <div ref={containerRef} className="relative w-full">
      {/* ── Input ── */}
      <div className="relative">
        <Input
          ref={inputRef}
          type="text"
          size="lg"
          value={query}
          onChange={(e) => handleChange(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => {
            if (query.length >= 3) setOpen(true);
          }}
          placeholder="Título o ISSN de la revista"
          className="rounded-full pr-28"
        />
        <div className="absolute right-1.5 top-1/2 -translate-y-1/2 flex items-center gap-1">
          {loading && <span className="text-xs text-fg-muted whitespace-nowrap mr-1">Buscando...</span>}
          {!loading && query.length > 0 && (
            <Button variant="ghost" size="icon" onClick={handleClear} aria-label="Limpiar" className="rounded-full">
              <FiX size={15} />
            </Button>
          )}
          <Button
            variant="primary"
            size="icon"
            onClick={triggerSearch}
            aria-label="Buscar"
            className="rounded-full"
          >
            <FiSearch size={15} />
          </Button>
        </div>
      </div>

      {/* ── Dropdown ── */}
      {showDropdown && (
        <div className="absolute left-0 right-0 top-[calc(100%+0.5rem)] z-dropdown max-h-72 overflow-y-auto rounded-2xl bg-surface border border-border shadow-lg overflow-hidden">
          {error && (
            <div className="px-5 py-3 text-sm text-danger flex items-center gap-2">
              <FiAlertCircle size={14} />
              {error}
            </div>
          )}

          {!loading && !error && resultados.length === 0 && query.length >= 3 && (
            <div className="px-5 py-3.5 text-sm text-fg-muted text-center">No se encontraron resultados</div>
          )}

          {loading && resultados.length === 0 && (
            <div className="px-5 py-3.5 flex items-center justify-center">
              <Spinner size="sm" />
            </div>
          )}

          {!error &&
            resultados.map((r) => {
              const hasIssn = !!extractIssn(r);
              return (
                <button
                  key={r.source_id}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => commitSelect(r)}
                  disabled={!hasIssn}
                  className="block w-full text-left px-5 py-2.5 border-b border-border last:border-0 transition-colors hover:bg-surface-muted disabled:opacity-50 disabled:cursor-default"
                >
                  <div className="flex items-baseline gap-2">
                    <div className="flex-1 min-w-0 text-sm font-medium text-fg truncate">{r.titulo}</div>
                    {!hasIssn && (
                      <span className="text-xs text-warning whitespace-nowrap flex-shrink-0">sin ISSN</span>
                    )}
                  </div>
                  {secondaryLine(r) && (
                    <div className="text-xs text-fg-muted mt-0.5 truncate">{secondaryLine(r)}</div>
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
