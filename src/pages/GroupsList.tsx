import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Card,
  Button,
  Alert,
  Skeleton,
  Badge,
  ChipSelector,
  DataTable,
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
  type ColumnDef,
} from '@juanarenas31/metrik-ui';
import { api } from '../services/api';

interface GrupoItem {
  id: number;
  nro_gruplac: string;
  cod_minciencias: string | null;
  nombre: string;
  clasificacion: string | null;
  ciudad: string | null;
  lider: string | null;
  interinstitucional: boolean;
}

type BadgeTone = 'primary' | 'success' | 'accent' | 'warning' | 'neutral';

/* Category tier → Metrik Badge tone. */
const CAT_TONE: Record<string, BadgeTone> = {
  A1: 'primary',
  A: 'success',
  B: 'accent',
  C: 'warning',
  D: 'neutral',
};

function CategoryBadge({ cat }: { cat: string | null }) {
  if (!cat) return <span className="text-fg-subtle">—</span>;
  return (
    <Badge tone={CAT_TONE[cat] ?? 'neutral'} size="sm" className="w-8 justify-center">
      {cat}
    </Badge>
  );
}

function hrefFor(g: GrupoItem) {
  return `/grupos/${g.cod_minciencias ?? g.nro_gruplac}`;
}

/**
 * Stretches a router Link to fill the whole table cell (cancels the cell's
 * p-3 padding with -m-3) so clicking anywhere on the row opens the group.
 * Only the primary cell is keyboard-focusable to avoid 5 tab stops per row.
 */
function CellLink({
  to,
  children,
  className,
  primary,
  label,
}: {
  to: string;
  children: React.ReactNode;
  className?: string;
  primary?: boolean;
  label?: string;
}) {
  return (
    <Link
      to={to}
      tabIndex={primary ? 0 : -1}
      aria-label={primary ? label : undefined}
      aria-hidden={primary ? undefined : true}
      className={`block -m-3 p-3 outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm ${className ?? ''}`}
    >
      {children}
    </Link>
  );
}

const CAT_ORDER = ['A1', 'A', 'B', 'C', 'D'];

const GroupsList: React.FC = () => {
  const [grupos, setGrupos] = useState<GrupoItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [catFilter, setCatFilter] = useState<string[]>([]);

  useEffect(() => {
    api
      .getGrupalcGrupos()
      .then((data: GrupoItem[]) => setGrupos(Array.isArray(data) ? data : []))
      .catch(() => setError('No se pudo cargar la lista de grupos'))
      .finally(() => setIsLoading(false));
  }, []);

  const catCounts = useMemo(
    () =>
      grupos.reduce<Record<string, number>>((acc, g) => {
        if (g.clasificacion) acc[g.clasificacion] = (acc[g.clasificacion] ?? 0) + 1;
        return acc;
      }, {}),
    [grupos],
  );

  const catOptions = useMemo(() => {
    const present = new Set(grupos.map((g) => g.clasificacion).filter(Boolean) as string[]);
    const ordered = [
      ...CAT_ORDER.filter((c) => present.has(c)),
      ...Array.from(present).filter((c) => !CAT_ORDER.includes(c)),
    ];
    return ordered.map((c) => ({ value: c, label: `${c} (${catCounts[c] ?? 0})` }));
  }, [grupos, catCounts]);

  const rows = useMemo(
    () =>
      catFilter.length === 0
        ? grupos
        : grupos.filter((g) => !!g.clasificacion && catFilter.includes(g.clasificacion)),
    [grupos, catFilter],
  );

  const columns = useMemo<ColumnDef<GrupoItem>[]>(
    () => [
      {
        accessorKey: 'clasificacion',
        header: 'Cat.',
        cell: ({ row }) => (
          <CellLink to={hrefFor(row.original)}>
            <CategoryBadge cat={row.original.clasificacion} />
          </CellLink>
        ),
      },
      {
        accessorKey: 'nombre',
        header: 'Nombre',
        cell: ({ row }) => (
          <CellLink to={hrefFor(row.original)} primary label={`Abrir ${row.original.nombre}`}>
            <span className="block min-w-0">
              <span className="block text-sm font-medium leading-tight text-fg">
                {row.original.nombre}
              </span>
              <span className="block text-[11px] font-mono tabular-nums mt-0.5 text-fg-subtle">
                {row.original.cod_minciencias ?? row.original.nro_gruplac}
              </span>
            </span>
          </CellLink>
        ),
      },
      {
        accessorKey: 'lider',
        header: 'Líder',
        cell: ({ row }) => (
          <CellLink to={hrefFor(row.original)}>
            {row.original.lider ? (
              <span className="inline-flex items-center gap-1.5 text-xs text-fg-muted">
                <span className="material-symbols-outlined text-[14px] text-fg-subtle">person</span>
                {row.original.lider}
              </span>
            ) : (
              <span className="text-fg-subtle">—</span>
            )}
          </CellLink>
        ),
      },
      {
        accessorKey: 'ciudad',
        header: 'Ciudad',
        cell: ({ row }) => (
          <CellLink to={hrefFor(row.original)}>
            {row.original.ciudad ? (
              <span className="inline-flex items-center gap-1.5 text-xs text-fg-muted">
                <span className="material-symbols-outlined text-[14px] text-fg-subtle">
                  location_on
                </span>
                {row.original.ciudad}
              </span>
            ) : (
              <span className="text-fg-subtle">—</span>
            )}
          </CellLink>
        ),
      },
      {
        accessorKey: 'interinstitucional',
        header: 'Interinst.',
        cell: ({ row }) => (
          <CellLink to={hrefFor(row.original)}>
            {row.original.interinstitucional ? (
              <Badge tone="primary" size="sm">Sí</Badge>
            ) : (
              <span className="text-fg-subtle">—</span>
            )}
          </CellLink>
        ),
      },
      {
        id: 'acciones',
        header: '',
        enableSorting: false,
        enableHiding: false,
        cell: ({ row }) => (
          <CellLink
            to={hrefFor(row.original)}
            className="flex justify-end text-fg-subtle hover:text-primary transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]">chevron_right</span>
          </CellLink>
        ),
      },
    ],
    [],
  );

  const downloadCSV = () => {
    const headers = ['Categoría', 'Nombre', 'Código', 'Líder', 'Ciudad', 'Interinstitucional'];
    const csvRows = rows.map((g) => [
      g.clasificacion ?? '',
      g.nombre,
      g.cod_minciencias ?? g.nro_gruplac,
      g.lider ?? '',
      g.ciudad ?? '',
      g.interinstitucional ? 'Sí' : 'No',
    ]);
    const csv = [headers, ...csvRows]
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'grupos_investigacion.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      {/* Breadcrumb */}
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link to="/grupos">Panorama</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Listado</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      {/* Page header */}
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-fg">Grupos de Investigación</h2>
          <p className="text-sm mt-0.5 text-fg-muted">
            {isLoading
              ? 'Cargando…'
              : `${rows.length} grupo${rows.length !== 1 ? 's' : ''}${
                  rows.length !== grupos.length ? ` de ${grupos.length}` : ''
                }`}
          </p>
        </div>
        <Button
          variant="secondary"
          onClick={downloadCSV}
          disabled={isLoading || rows.length === 0}
          leftIcon={<span className="material-symbols-outlined text-[16px]">download</span>}
        >
          <span className="hidden sm:inline">Exportar CSV</span>
        </Button>
      </div>

      {/* Error */}
      {error && (
        <Alert tone="danger">{error}</Alert>
      )}

      {/* Category filter */}
      {catOptions.length > 0 && (
        <ChipSelector options={catOptions} value={catFilter} onValueChange={setCatFilter} />
      )}

      {/* Data table / loading */}
      {isLoading ? (
        <Card className="p-0 overflow-hidden">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="flex items-center gap-4 px-5 py-3.5 border-b border-border last:border-b-0">
              <Skeleton className="w-8 h-5 flex-shrink-0" />
              <div className="flex-1 space-y-1.5">
                <Skeleton className="h-3.5 w-1/2" />
                <Skeleton className="h-3 w-1/3" />
              </div>
              <Skeleton className="hidden sm:block w-36 h-3" />
              <Skeleton className="hidden md:block w-24 h-3" />
              <Skeleton className="w-4 h-4 flex-shrink-0" />
            </div>
          ))}
        </Card>
      ) : (
        <DataTable
          columns={columns}
          data={rows}
          filterColumn="nombre"
          filterPlaceholder="Buscar grupo por nombre…"
          pageSize={15}
        />
      )}
    </div>
  );
};

export default GroupsList;
