import React, { useCallback, useEffect, useMemo, useReducer, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Card,
  Button,
  Badge,
  Alert,
  Skeleton,
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
  toast,
} from '@juanarenas31/metrik-ui';
import { DataTable, type ColumnDef } from '@juanarenas31/metrik-ui/table';
import { api } from '../services/api';
import { Can } from '../auth/AuthProvider';
import CentroFormDialog from '../components/sections/CentroFormDialog';
import type { Centro } from '../types';

/** Estado de carga del listado de centros (data + loading + error van siempre juntos). */
type CentrosState = { centros: Centro[]; isLoading: boolean; error: string | null };
type CentrosAction =
  | { type: 'start' }
  | { type: 'success'; centros: Centro[] }
  | { type: 'error'; error: string };

const centrosInitial: CentrosState = { centros: [], isLoading: true, error: null };

function centrosReducer(state: CentrosState, action: CentrosAction): CentrosState {
  switch (action.type) {
    case 'start':
      return { ...state, isLoading: true, error: null };
    case 'success':
      return { centros: action.centros, isLoading: false, error: null };
    case 'error':
      return { ...state, isLoading: false, error: action.error };
    default:
      return state;
  }
}

function EstadoBadge({ estado }: { estado: string }) {
  const activo = estado?.toLowerCase() === 'activo';
  return (
    <Badge tone={activo ? 'success' : 'neutral'} size="sm" className="capitalize">
      {activo ? '✓' : '✗'}
    </Badge>
  );
}

const CentrosList: React.FC = () => {
  const navigate = useNavigate();
  const [{ centros, isLoading, error }, dispatch] = useReducer(centrosReducer, centrosInitial);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Centro | null>(null);
  const [deleting, setDeleting] = useState<Centro | null>(null);

  const fetchCentros = useCallback(() => {
    dispatch({ type: 'start' });
    api
      .listCentros()
      .then((data) => dispatch({ type: 'success', centros: Array.isArray(data) ? data : [] }))
      .catch(() => dispatch({ type: 'error', error: 'No se pudo cargar la lista de centros' }));
  }, []);

  useEffect(() => {
    fetchCentros();
  }, [fetchCentros]);

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };
  const openEdit = (c: Centro) => {
    setEditing(c);
    setFormOpen(true);
  };

  const handleDelete = async () => {
    if (!deleting) return;
    const c = deleting;
    setDeleting(null);
    try {
      await api.deleteCentro(c.id);
      toast.success(`Centro "${c.nombre}" eliminado`);
      fetchCentros();
    } catch (err) {
      const e = err as { response?: { status?: number; data?: { detail?: string } } };
      toast.error(e.response?.data?.detail ?? 'No se pudo eliminar el centro');
    }
  };

  const columns = useMemo<ColumnDef<Centro>[]>(
    () => [
      {
        accessorKey: 'codigo',
        header: 'Código',
        cell: ({ row }) => (
          <span className="font-mono text-xs font-medium text-fg tabular-nums">
            {row.original.codigo}
          </span>
        ),
      },
      {
        accessorKey: 'nombre',
        header: 'Nombre',
        cell: ({ row }) => (
          <Link
            to={`/grupos/centros/${row.original.id}`}
            className="text-sm font-medium text-fg hover:text-primary transition-colors"
          >
            {row.original.nombre}
          </Link>
        ),
      },
      {
        accessorKey: 'siglas',
        header: 'Siglas',
        cell: ({ row }) =>
          row.original.siglas ? (
            <span className="text-xs text-fg-muted">{row.original.siglas}</span>
          ) : (
            <span className="text-fg-subtle">—</span>
          ),
      },
      {
        accessorKey: 'director',
        header: 'Director',
        cell: ({ row }) =>
          row.original.director ? (
            <span className="text-xs text-fg-muted">{row.original.director}</span>
          ) : (
            <span className="text-fg-subtle">—</span>
          ),
      },
      {
        accessorKey: 'estado',
        header: 'Estado',
        cell: ({ row }) => <EstadoBadge estado={row.original.estado} />,
      },
      {
        accessorKey: 'grupos_count',
        header: 'Grupos',
        cell: ({ row }) => (
          <Badge tone="neutral" size="sm" className="tabular-nums">
            {row.original.grupos_count ?? 0}
          </Badge>
        ),
      },
      {
        id: 'acciones',
        header: '',
        enableSorting: false,
        enableHiding: false,
        cell: ({ row }) => (
          <div className="flex items-center justify-end gap-0.5">
            <Button
              variant="ghost"
              size="icon"
              title="Ver detalle"
              aria-label="Ver detalle"
              onClick={() => navigate(`/grupos/centros/${row.original.id}`)}
            >
              <span className="material-symbols-outlined text-[18px]">visibility</span>
            </Button>
            <Can permission="catalogs:write">
              <Button
                variant="ghost"
                size="icon"
                title="Editar"
                aria-label="Editar"
                onClick={() => openEdit(row.original)}
              >
                <span className="material-symbols-outlined text-[18px]">edit</span>
              </Button>
              <Button
                variant="ghost"
                size="icon"
                title="Eliminar"
                aria-label="Eliminar"
                className="text-danger hover:text-danger"
                onClick={() => setDeleting(row.original)}
              >
                <span className="material-symbols-outlined text-[18px]">delete</span>
              </Button>
            </Can>
          </div>
        ),
      },
    ],
    [navigate],
  );

  return (
    <div className="space-y-5">
      {/* Breadcrumb */}
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link to="/grupos">Grupos</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Centros</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      {/* Header */}
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-fg">Centros</h2>
          <p className="text-sm mt-0.5 text-fg-muted">
            {isLoading
              ? 'Cargando…'
              : `${centros.length} centro${centros.length !== 1 ? 's' : ''}`}
          </p>
        </div>
        <Can permission="catalogs:write">
          <Button
            variant="primary"
            onClick={openCreate}
            leftIcon={<span className="material-symbols-outlined text-[16px]">add</span>}
          >
            Nuevo centro
          </Button>
        </Can>
      </div>

      {error && <Alert tone="danger">{error}</Alert>}

      {/* Tabla / loading */}
      {isLoading ? (
        <Card className="p-0 overflow-hidden">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="flex items-center gap-4 px-5 py-3.5 border-b border-border last:border-b-0">
              <Skeleton className="w-20 h-3 flex-shrink-0" />
              <Skeleton className="flex-1 h-3.5" />
              <Skeleton className="hidden sm:block w-24 h-3" />
              <Skeleton className="w-16 h-5" />
            </div>
          ))}
        </Card>
      ) : (
        <DataTable
          columns={columns}
          data={centros}
          filterColumn="nombre"
          filterPlaceholder="Buscar centro por nombre…"
          pageSize={15}
        />
      )}

      {/* Form crear/editar */}
      <CentroFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        centro={editing}
        onSaved={fetchCentros}
      />

      {/* Confirmación de borrado */}
      <AlertDialog open={!!deleting} onOpenChange={(o) => !o && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Eliminar centro</AlertDialogTitle>
            <AlertDialogDescription>
              ¿Seguro que deseas eliminar el centro{' '}
              <strong className="text-fg">{deleting?.nombre}</strong>? Los grupos asociados quedarán
              sin centro. Esta acción no se puede deshacer.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-danger text-white hover:bg-danger/90"
            >
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default CentrosList;
