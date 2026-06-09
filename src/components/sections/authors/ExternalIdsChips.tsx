import { platformUrl } from '../../../config/externalLinks';
import type { ExternalIdsMap } from '../../../types/authors';

interface ExternalIdsChipsProps {
  /** Mapa AGREGADO de IDs externos del grupo: { scopus: ["111","222"], ... } */
  externalIds?: ExternalIdsMap;
  orcids?: string[];
  className?: string;
}

/** Metadatos visuales por fuente (label, color del punto, builder de URL). */
const SOURCE_META: Record<
  string,
  { label: string; dot: string; url?: (id: string) => string | null }
> = {
  orcid:          { label: 'ORCID',          dot: 'bg-emerald-500', url: platformUrl.orcid },
  scopus:         { label: 'Scopus',         dot: 'bg-amber-500',   url: platformUrl.scopus },
  wos:            { label: 'Web of Science', dot: 'bg-teal-500',    url: platformUrl.wos },
  cvlac:          { label: 'CvLAC',          dot: 'bg-violet-500',  url: platformUrl.cvlac },
  openalex:       { label: 'OpenAlex',       dot: 'bg-slate-500',   url: platformUrl.openalex },
  google_scholar: { label: 'Google Scholar', dot: 'bg-blue-500',    url: platformUrl.googleScholar },
};

function metaFor(source: string) {
  return (
    SOURCE_META[source] ?? {
      label: source.charAt(0).toUpperCase() + source.slice(1),
      dot: 'bg-fg-subtle',
      url: undefined,
    }
  );
}

/**
 * Chips de identificadores externos AGREGADOS de un grupo de identidad.
 * Por cada fuente muestra TODOS los IDs (p. ej. "Scopus: 111, 222, 333"),
 * con enlaces externos cuando la plataforma los soporta.
 */
export default function ExternalIdsChips({ externalIds, orcids, className }: ExternalIdsChipsProps) {
  // Funde orcids (lista separada) dentro del mapa por uniformidad.
  const merged: ExternalIdsMap = { ...(externalIds ?? {}) };
  if (orcids && orcids.length) {
    const existing = new Set(merged.orcid ?? []);
    merged.orcid = [...(merged.orcid ?? []), ...orcids.filter((o) => !existing.has(o))];
  }

  const entries = Object.entries(merged).filter(([, ids]) => Array.isArray(ids) && ids.length > 0);

  if (entries.length === 0) {
    return (
      <p className={`text-xs text-fg-subtle italic ${className ?? ''}`}>
        Sin identificadores externos registrados.
      </p>
    );
  }

  return (
    <div className={`flex flex-wrap gap-2 ${className ?? ''}`}>
      {entries.map(([source, ids]) => {
        const meta = metaFor(source);
        return (
          <div
            key={source}
            className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface-muted/60 px-2.5 py-1.5"
          >
            <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${meta.dot}`} />
            <span className="text-[11px] font-semibold uppercase tracking-wide text-fg-muted">
              {meta.label}
            </span>
            <div className="flex flex-wrap items-center gap-1">
              {ids.map((id) => {
                const href = meta.url?.(id) ?? null;
                if (href) {
                  return (
                    <a
                      key={id}
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[12px] font-mono text-primary hover:underline"
                      title={`Abrir ${meta.label}`}
                    >
                      {id}
                    </a>
                  );
                }
                return (
                  <span key={id} className="text-[12px] font-mono text-fg">
                    {id}
                  </span>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
