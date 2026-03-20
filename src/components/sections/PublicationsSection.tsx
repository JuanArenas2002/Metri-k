import React, { useState } from 'react';
import type { Publication } from '../../types';

interface PublicationsSectionProps {
  publications?: Publication[];
  totalPublications?: number;
  isLoading?: boolean;
}

// Map internal status to display label + styles
const STATUS_MAP: Record<string, { label: string; className: string; dot?: string }> = {
  published:    { label: 'Publicado',        className: 'bg-blue-50 text-blue-700',   dot: 'bg-blue-500' },
  Publicado:    { label: 'Publicado',        className: 'bg-blue-50 text-blue-700',   dot: 'bg-blue-500' },
  pending:      { label: 'Pendiente Aval',   className: 'bg-amber-50 text-amber-700', dot: 'bg-amber-500' },
  'Pendiente Aval': { label: 'Pendiente Aval', className: 'bg-amber-50 text-amber-700', dot: 'bg-amber-500' },
  in_press:     { label: 'Aceptado',         className: 'bg-green-50 text-green-700', dot: 'bg-green-500' },
  accepted:     { label: 'Aceptado',         className: 'bg-green-50 text-green-700', dot: 'bg-green-500' },
  Aceptado:     { label: 'Aceptado',         className: 'bg-green-50 text-green-700', dot: 'bg-green-500' },
  registered:   { label: 'Registrado CvLAC', className: 'bg-indigo-50 text-indigo-700', dot: 'bg-indigo-500' },
  'Registrado CvLAC': { label: 'Registrado CvLAC', className: 'bg-indigo-50 text-indigo-700', dot: 'bg-indigo-500' },
  postulated:   { label: 'Postulado',        className: 'bg-slate-100 text-slate-500', dot: 'bg-slate-400' },
  Postulado:    { label: 'Postulado',        className: 'bg-slate-100 text-slate-500', dot: 'bg-slate-400' },
};

// Map type to display label + color class
const TYPE_MAP: Record<string, { label: string; className: string }> = {
  journal:    { label: 'Artículo',  className: 'bg-purple-50 text-purple-700' },
  article:    { label: 'Artículo',  className: 'bg-purple-50 text-purple-700' },
  Artículo:   { label: 'Artículo',  className: 'bg-purple-50 text-purple-700' },
  GNC:        { label: 'GNC',       className: 'bg-purple-50 text-purple-700' },
  conference: { label: 'Capítulo',  className: 'bg-teal-50 text-teal-700' },
  chapter:    { label: 'Capítulo',  className: 'bg-teal-50 text-teal-700' },
  Capítulo:   { label: 'Capítulo',  className: 'bg-teal-50 text-teal-700' },
  book:       { label: 'Libro',     className: 'bg-amber-50 text-amber-700' },
  Libro:      { label: 'Libro',     className: 'bg-amber-50 text-amber-700' },
  software:   { label: 'Software',  className: 'bg-blue-50 text-blue-700' },
  Software:   { label: 'Software',  className: 'bg-blue-50 text-blue-700' },
  DTI:        { label: 'DTI',       className: 'bg-rose-50 text-rose-700' },
  ASC:        { label: 'ASC',       className: 'bg-teal-50 text-teal-700' },
  FRH:        { label: 'FRH',       className: 'bg-amber-50 text-amber-700' },
};

const getStatusStyle = (status: string) =>
  STATUS_MAP[status] ?? { label: status, className: 'bg-slate-100 text-slate-500', dot: 'bg-slate-400' };

const getTypeStyle = (type: string) =>
  TYPE_MAP[type] ?? { label: type, className: 'bg-slate-100 text-slate-600' };

const PAGE_SIZE = 10;

const PublicationsSection: React.FC<PublicationsSectionProps> = ({
  publications = [],
  totalPublications,
  isLoading = false,
}) => {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  if (isLoading) {
    return (
      <section className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden mb-8 animate-pulse">
        <div className="p-6 border-b border-slate-100">
          <div className="h-6 bg-slate-200 rounded w-48" />
        </div>
        <div className="p-4 border-b border-slate-100">
          <div className="h-9 bg-slate-200 rounded w-64" />
        </div>
        <div className="divide-y divide-slate-100">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="flex items-center gap-4 px-6 py-4">
              <div className="h-4 bg-slate-200 rounded flex-1" />
              <div className="h-4 bg-slate-200 rounded w-16" />
              <div className="h-6 bg-slate-200 rounded w-24" />
            </div>
          ))}
        </div>
      </section>
    );
  }

  const filtered = publications.filter((p) =>
    p.title.toLowerCase().includes(search.toLowerCase())
  );
  const total = totalPublications ?? filtered.length;
  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <section className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden mb-8">
      {/* Header */}
      <div className="p-6 border-b border-slate-100">
        <div className="flex justify-between items-center w-full">
          <h3 className="font-bold text-lg text-slate-800 tracking-tight">
            Estado de Productos
          </h3>
          <div className="flex items-center gap-1.5 px-2.5 py-1 bg-slate-50 border border-slate-100 rounded-full">
            <span className="material-symbols-outlined text-[14px] text-slate-400">lock</span>
            <span className="text-[11px] font-semibold text-slate-500">Vista Privada</span>
          </div>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-3">
        <div className="relative flex-1 max-w-xs">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[18px] text-slate-400">
            search
          </span>
          <input
            type="text"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Buscar producto..."
            className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-4 py-2 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-400 focus:border-blue-400 transition-all"
          />
        </div>
        <button className="flex items-center gap-1.5 px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors">
          <span className="material-symbols-outlined text-[18px]">tune</span>
          Filtrar
        </button>
      </div>

      {/* Table */}
      {paginated.length === 0 ? (
        <div className="py-16 text-center text-slate-400">
          <span className="material-symbols-outlined text-5xl mb-3 opacity-30">description</span>
          <p className="text-sm">
            {search ? 'No se encontraron productos con ese criterio' : 'No hay productos registrados'}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                <th className="text-left px-6 py-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  Tipo — Nombre del Producto
                </th>
                <th className="text-left px-6 py-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider whitespace-nowrap">
                  Fecha
                </th>
                <th className="text-left px-6 py-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  Estado
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginated.map((pub) => {
                const typeStyle = getTypeStyle(pub.subtype ?? pub.type);
                const statusStyle = getStatusStyle(pub.status);
                return (
                  <tr
                    key={pub.id}
                    className="hover:bg-slate-50/50 transition-colors group"
                  >
                    {/* Type + Title */}
                    <td className="px-6 py-4">
                      <div className="flex items-start gap-3">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider whitespace-nowrap flex-shrink-0 mt-0.5 ${typeStyle.className}`}
                        >
                          {typeStyle.label}
                        </span>
                        <span className="text-sm font-medium text-slate-700 group-hover:text-slate-900 leading-snug transition-colors">
                          {pub.title}
                        </span>
                      </div>
                    </td>

                    {/* Year */}
                    <td className="px-6 py-4 text-sm text-slate-500 whitespace-nowrap">
                      {pub.year || '—'}
                    </td>

                    {/* Status badge */}
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${statusStyle.className}`}
                      >
                        {statusStyle.dot && (
                          <span className={`w-1.5 h-1.5 rounded-full ${statusStyle.dot}`} />
                        )}
                        {statusStyle.label}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      {filtered.length > 0 && (
        <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-between">
          <p className="text-xs text-slate-500">
            Mostrando{' '}
            <span className="font-semibold text-slate-700">
              {Math.min((page - 1) * PAGE_SIZE + 1, filtered.length)}–
              {Math.min(page * PAGE_SIZE, filtered.length)}
            </span>{' '}
            de{' '}
            <span className="font-semibold text-slate-700">{total}</span>{' '}
            resultados
          </p>
          {totalPages > 1 && (
            <div className="flex items-center gap-1">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="w-8 h-8 flex items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <span className="material-symbols-outlined text-[16px]">chevron_left</span>
              </button>
              {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className={`w-8 h-8 flex items-center justify-center rounded-lg border text-xs font-semibold transition-colors ${
                    p === page
                      ? 'bg-blue-600 border-blue-600 text-white'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {p}
                </button>
              ))}
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="w-8 h-8 flex items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <span className="material-symbols-outlined text-[16px]">chevron_right</span>
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
};

export default PublicationsSection;
