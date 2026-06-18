import { useEffect, useRef, useState } from 'react';
import { Input, Spinner, Badge } from '@juanarenas31/metrik-ui';
import { api } from '../../../services/api';

/** Resultado mínimo de la búsqueda de autores. */
export interface AuthorHit {
  id: number;
  name: string;
  orcid?: string | null;
  is_institutional?: boolean;
  primary_author_id?: number | null;
  pub_count?: number;
}

interface AuthorSearchInputProps {
  onSelect: (author: AuthorHit) => void;
  placeholder?: string;
  /** ids ya seleccionados, para marcarlos en el dropdown. */
  excludeIds?: number[];
  autoFocus?: boolean;
  /** id del input interno, para asociarlo con un <label htmlFor>. */
  inputId?: string;
}

const DEBOUNCE_MS = 300;
const MIN_CHARS = 2;
/** Referencia estable para el default de array (evita re-render de hijos memoizados). */
const EMPTY: never[] = [];

/* eslint-disable @typescript-eslint/no-explicit-any */
function normalize(raw: any): AuthorHit {
  return {
    id: raw.id,
    name: raw.name ?? raw.full_name ?? '',
    orcid: raw.orcid ?? null,
    is_institutional: raw.is_institutional ?? raw.isInstitutional ?? false,
    primary_author_id: raw.primary_author_id ?? null,
    pub_count: raw.pub_count ?? raw.publication_count ?? raw.total_publications ?? undefined,
  };
}

function extract(response: unknown): AuthorHit[] {
  let arr: unknown[] = [];
  if (Array.isArray(response)) arr = response;
  else if (response && typeof response === 'object') {
    const r = response as Record<string, unknown>;
    for (const k of ['data', 'results', 'items', 'authors']) {
      if (Array.isArray(r[k])) { arr = r[k] as unknown[]; break; }
    }
  }
  return arr.map(normalize);
}

/**
 * Buscador de autores con dropdown asíncrono (search-as-you-type).
 * Usa GET /authors/search por nombre (ILIKE) o ORCID exacto.
 */
export default function AuthorSearchInput({
  onSelect,
  placeholder = 'Buscar autor por nombre u ORCID…',
  excludeIds = EMPTY,
  autoFocus,
  inputId,
}: AuthorSearchInputProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<AuthorHit[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  const runSearch = (value: string) => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    const trimmed = value.trim();
    if (trimmed.length < MIN_CHARS) {
      setResults([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    debounceRef.current = setTimeout(async () => {
      try {
        const res = await api.searchAuthors({ q: trimmed, limit: 20 });
        setResults(extract(res));
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Error en la búsqueda');
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, DEBOUNCE_MS);
  };

  const handleChange = (v: string) => {
    setQuery(v);
    setOpen(true);
    runSearch(v);
  };

  const commit = (a: AuthorHit) => {
    onSelect(a);
    setOpen(false);
    setQuery('');
    setResults([]);
    inputRef.current?.blur();
  };

  const showDropdown = open && query.trim().length >= MIN_CHARS;

  return (
    <div ref={containerRef} className="relative w-full">
      <div className="relative">
        <span className="material-symbols-outlined text-[18px] text-fg-subtle absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">
          search
        </span>
        <Input
          ref={inputRef}
          id={inputId}
          type="text"
          value={query}
          autoFocus={autoFocus}
          onChange={(e) => handleChange(e.target.value)}
          onFocus={() => { if (query.trim().length >= MIN_CHARS) setOpen(true); }}
          placeholder={placeholder}
          className="pl-10"
        />
        {loading && (
          <span className="absolute right-3 top-1/2 -translate-y-1/2">
            <Spinner size="sm" />
          </span>
        )}
      </div>

      {showDropdown && (
        <div className="absolute left-0 right-0 top-[calc(100%+0.4rem)] z-dropdown max-h-80 overflow-y-auto rounded-xl bg-surface border border-border shadow-lg">
          {error && (
            <div className="px-4 py-3 text-sm text-danger flex items-center gap-2">
              <span className="material-symbols-outlined text-[15px]">error</span>
              {error}
            </div>
          )}

          {!loading && !error && results.length === 0 && (
            <div className="px-4 py-3.5 text-sm text-fg-muted text-center">
              Sin coincidencias
            </div>
          )}

          {results.map((a) => {
            const already = excludeIds.includes(a.id);
            const isSecondary = a.primary_author_id != null;
            return (
              <button
                key={a.id}
                type="button"
                disabled={already}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => commit(a)}
                className="block w-full text-left px-4 py-2.5 border-b border-border last:border-0 transition-colors hover:bg-surface-muted disabled:opacity-45 disabled:cursor-default"
              >
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[16px] text-fg-subtle flex-shrink-0">
                    {a.is_institutional ? 'verified_user' : 'person'}
                  </span>
                  <span className="flex-1 min-w-0 text-sm font-medium text-fg truncate">{a.name}</span>
                  {isSecondary && <Badge tone="warning" size="sm">secundario</Badge>}
                  {already && <Badge tone="neutral" size="sm">añadido</Badge>}
                </div>
                <div className="mt-0.5 ml-6 flex items-center gap-2 text-[11px] text-fg-subtle">
                  <span className="font-mono">#{a.id}</span>
                  {a.orcid && <span className="truncate">ORCID {a.orcid}</span>}
                  {a.pub_count != null && <span>· {a.pub_count} pubs</span>}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
