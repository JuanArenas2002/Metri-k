import React, { useMemo, useState } from 'react';
import { Button, Badge } from '@juanarenas31/metrik-ui';
import type { PublicationRead } from '../../types';
import { FILTRO_VACIO, type FiltroPublicaciones } from '../../utils/filtrarPublicaciones';
import { etiquetaTipoDocumento } from '../../utils/tipoDocumento';

const SELECT_CLS =
  'w-full px-2.5 py-1.5 border border-border rounded-md text-xs bg-surface focus:border-accent ' +
  'focus:shadow-focus outline-none text-fg transition-colors hover:border-border-strong';

function Campo({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-2xs font-medium text-fg-muted uppercase tracking-uppercase mb-1.5">
        {label}
      </label>
      {children}
    </div>
  );
}

interface Props {
  /** Universo sin filtrar: de aquí salen las opciones de los desplegables. */
  publicaciones: PublicationRead[];
  valor: FiltroPublicaciones;
  onChange: (f: FiltroPublicaciones) => void;
  /** Cuántas quedan tras filtrar, para el contador. */
  resultados: number;
}

/**
 * Filtro avanzado de la tabla de publicaciones. Complementa la búsqueda por
 * título que ya trae DataTable: aquí van los campos que no son texto libre.
 *
 * Selects nativos en vez de un combobox: son listas cortas y cerradas, y el
 * nativo ya da teclado y accesibilidad gratis.
 */
const PublicacionesFiltroAvanzado: React.FC<Props> = ({
  publicaciones,
  valor,
  onChange,
  resultados,
}) => {
  const [abierto, setAbierto] = useState(false);

  const { tipos, categorias, anios } = useMemo(() => {
    const t = new Set<string>();
    const c = new Set<string>();
    const a: number[] = [];
    for (const p of publicaciones) {
      if (p.publication_type) t.add(p.publication_type);
      const cat = p.nme_categoria_pd ?? p.categoria_proyectada;
      if (cat) c.add(cat);
      if (p.publication_year) a.push(p.publication_year);
    }
    return {
      tipos: [...t].sort((a, b) => etiquetaTipoDocumento(a).localeCompare(etiquetaTipoDocumento(b))),
      categorias: [...c].sort(),
      anios: a.length ? { min: Math.min(...a), max: Math.max(...a) } : null,
    };
  }, [publicaciones]);

  const activos = Object.values(valor).filter(Boolean).length;

  return (
    <div className="mb-4">
      <div className="flex items-center gap-2">
        <Button
          variant={activos > 0 ? 'primary' : 'secondary'}
          size="sm"
          onClick={() => setAbierto((v) => !v)}
          leftIcon={<span className="material-symbols-outlined text-[15px]">filter_list</span>}
        >
          Filtro avanzado
          {activos > 0 && (
            <Badge tone="neutral" size="sm" className="ml-1.5">
              {activos}
            </Badge>
          )}
        </Button>
        {activos > 0 && (
          <>
            <span className="text-xs text-fg-muted tabular-nums">
              {resultados} de {publicaciones.length}
            </span>
            <Button variant="ghost" size="sm" onClick={() => onChange(FILTRO_VACIO)}>
              Limpiar
            </Button>
          </>
        )}
      </div>

      {abierto && (
        <>
        <div className="mt-3 p-4 rounded-lg border border-border bg-surface-muted/40 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
          <Campo label="Año desde">
            <input
              type="number"
              className={SELECT_CLS}
              value={valor.anioDesde}
              min={anios?.min}
              max={anios?.max}
              placeholder={anios ? String(anios.min) : ''}
              onChange={(e) => onChange({ ...valor, anioDesde: e.target.value })}
            />
          </Campo>
          <Campo label="Año hasta">
            <input
              type="number"
              className={SELECT_CLS}
              value={valor.anioHasta}
              min={anios?.min}
              max={anios?.max}
              placeholder={anios ? String(anios.max) : ''}
              onChange={(e) => onChange({ ...valor, anioHasta: e.target.value })}
            />
          </Campo>
          <Campo label="Tipo de documento">
            <select
              className={SELECT_CLS}
              value={valor.tipo}
              onChange={(e) => onChange({ ...valor, tipo: e.target.value })}
            >
              <option value="">Todos</option>
              {tipos.map((t) => (
                <option key={t} value={t}>
                  {etiquetaTipoDocumento(t)}
                </option>
              ))}
            </select>
          </Campo>
          <Campo label="Categoría">
            <select
              className={SELECT_CLS}
              value={valor.categoria}
              onChange={(e) => onChange({ ...valor, categoria: e.target.value })}
            >
              <option value="">Todas</option>
              {categorias.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </Campo>
          <Campo label="DOI">
            <select
              className={SELECT_CLS}
              value={valor.conDoi}
              onChange={(e) => onChange({ ...valor, conDoi: e.target.value })}
            >
              <option value="">Todas</option>
              <option value="si">Con DOI</option>
              <option value="no">Sin DOI</option>
            </select>
          </Campo>
        </div>
        </>
      )}
    </div>
  );
};

export default PublicacionesFiltroAvanzado;
