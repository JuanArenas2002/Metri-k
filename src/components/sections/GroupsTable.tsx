import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Badge, ChipSelector } from '@juanarenas31/metrik-ui';
import { DataTable, type ColumnDef } from '@juanarenas31/metrik-ui/table';

export interface GrupoItem {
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

const CAT_ORDER = ['A1', 'A', 'B', 'C', 'D'];

/* Category tier → Metrik Badge tone. */
const CAT_TONE: Record<string, BadgeTone> = {
  A1: 'primary',
  A: 'success',
  B: 'accent',
  C: 'warning',
  D: 'neutral',
};

function hrefFor(g: GrupoItem) {
  return `/grupos/${g.cod_minciencias ?? g.nro_gruplac}`;
}

function CategoryBadge({ cat }: { cat: string | null }) {
  if (!cat) return <span className="text-fg-subtle">—</span>;
  return (
    <Badge tone={CAT_TONE[cat] ?? 'neutral'} size="sm" className="w-8 justify-center">
      {cat}
    </Badge>
  );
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

interface GroupsTableProps {
  grupos: GrupoItem[];
  pageSize?: number;
}

/**
 * Tabla de grupos reutilizable: buscador por nombre + filtro por categoría
 * (ChipSelector) + paginación. La fila completa enlaza al detalle del grupo.
 */
const GroupsTable: React.FC<GroupsTableProps> = ({ grupos, pageSize = 15 }) => {
  const [catFilter, setCatFilter] = useState<string[]>([]);

  const catOptions = useMemo(() => {
    const counts = grupos.reduce<Record<string, number>>((acc, g) => {
      if (g.clasificacion) acc[g.clasificacion] = (acc[g.clasificacion] ?? 0) + 1;
      return acc;
    }, {});
    const present = new Set(grupos.flatMap((g) => (g.clasificacion ? [g.clasificacion] : [])));
    const ordered = [
      ...CAT_ORDER.filter((c) => present.has(c)),
      ...Array.from(present).filter((c) => !CAT_ORDER.includes(c)),
    ];
    return ordered.map((c) => ({ value: c, label: `${c} (${counts[c] ?? 0})` }));
  }, [grupos]);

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
                <span className="material-symbols-outlined text-[14px] text-fg-subtle">location_on</span>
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

  return (
    <div className="space-y-3">
      {catOptions.length > 0 && (
        <ChipSelector options={catOptions} value={catFilter} onValueChange={setCatFilter} />
      )}
      <DataTable
        columns={columns}
        data={rows}
        filterColumn="nombre"
        filterPlaceholder="Buscar grupo por nombre…"
        pageSize={pageSize}
      />
    </div>
  );
};

export default GroupsTable;
