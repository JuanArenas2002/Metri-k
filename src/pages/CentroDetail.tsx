import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Card,
  Button,
  Badge,
  Alert,
  Skeleton,
  EmptyState,
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
  toast,
} from '@juanarenas31/metrik-ui';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@juanarenas31/metrik-ui/table';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@juanarenas31/metrik-ui/charts';
import { BarChart, Bar, CartesianGrid, XAxis, YAxis, Cell, LabelList } from 'recharts';
import { api } from '../services/api';
import { Can } from '../auth/AuthProvider';
import CentroFormDialog from '../components/sections/CentroFormDialog';
import AsociarGruposDialog from '../components/sections/AsociarGruposDialog';
import ChartDownloadButton from '../components/sections/ChartDownloadButton';
import NotFound from './NotFound';
import { CATEGORIA_TONE } from '../constants/categorias';
import { buildCentroCategoriaData, type CentroCategoriaDatum } from '../utils/centroCategoriaData';
import type { Centro, CentroDetalle } from '../types';

const categoriaChartConfig: ChartConfig = {
  count: { label: 'Grupos' },
};

/** Referencia estable para el fallback vacío (evita que `useMemo([grupos])` se recalcule cada render). */
const EMPTY_GRUPOS: CentroDetalle['grupos'] = [];

function EstadoBadge({ estado }: { estado: string }) {
  const activo = estado?.toLowerCase() === 'activo';
  return (
    <Badge tone={activo ? 'success' : 'neutral'} size="sm" className="capitalize">
      {estado}
    </Badge>
  );
}

const InfoItem: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <div>
    <p className="text-2xs font-bold uppercase tracking-wider text-fg-muted mb-0.5">{label}</p>
    <div className="text-sm text-fg">{children}</div>
  </div>
);

interface CentroOverviewProps {
  centro: CentroDetalle;
  centroId: number;
  categoriaData: CentroCategoriaDatum[];
  quitando: number | null;
  onEdit: () => void;
  onAssociate: () => void;
  onRemoveGrupo: (grupoId: number, nombre: string) => void;
}

const CentroOverview: React.FC<CentroOverviewProps> = ({
  centro,
  centroId,
  categoriaData,
  quitando,
  onEdit,
  onAssociate,
  onRemoveGrupo,
}) => {
  const grupos = centro.grupos ?? [];
  const categoriaChartRef = useRef<HTMLDivElement>(null);
  return (
    <>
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
            <BreadcrumbLink asChild>
              <Link to="/grupos/centros">Centros</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage className="max-w-[40ch] truncate">{centro.nombre}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      {/* Datos del centro */}
      <Card className="p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3 flex-wrap mb-5">
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-xl font-semibold tracking-tight text-fg">{centro.nombre}</h2>
              <EstadoBadge estado={centro.estado} />
            </div>
            <p className="text-sm mt-0.5 font-mono text-fg-muted tabular-nums">{centro.codigo}</p>
          </div>
          <Can permission="catalogs:write">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => onEdit()}
              leftIcon={<span className="material-symbols-outlined text-[16px]">edit</span>}
            >
              Editar
            </Button>
          </Can>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-border">
          <InfoItem label="Siglas">{centro.siglas || <span className="text-fg-subtle">—</span>}</InfoItem>
          <InfoItem label="Director">{centro.director || <span className="text-fg-subtle">—</span>}</InfoItem>
          <InfoItem label="Fecha creación">
            <span className="font-mono tabular-nums">
              {centro.fecha_creacion || <span className="text-fg-subtle font-sans">—</span>}
            </span>
          </InfoItem>
          <InfoItem label="Grupos">
            <span className="font-mono tabular-nums">{grupos.length}</span>
          </InfoItem>
        </div>
      </Card>

      {/* Distribución de grupos asociados por categoría */}
      <Card className="p-5 sm:p-6">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-fg">Grupos asociados por categoría</h3>
            <p className="text-xs text-fg-muted mt-0.5">Distribución actual de clasificación Minciencias</p>
          </div>
          <ChartDownloadButton
            targetRef={categoriaChartRef}
            filename={`centro-${centroId}-grupos-por-categoria`}
          />
        </div>

        {grupos.length === 0 ? (
          <p className="text-sm text-fg-muted text-center py-10">Sin grupos asociados para graficar</p>
        ) : (
          <div ref={categoriaChartRef}>
            <ChartContainer config={categoriaChartConfig} className="aspect-auto h-[260px] w-full">
              <BarChart data={categoriaData} margin={{ top: 16, right: 12, left: 4, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke="var(--metrik-border)" strokeDasharray="3 3" />
                <XAxis
                  dataKey="categoria"
                  tickLine={false}
                  axisLine={false}
                  tickMargin={8}
                  tick={{ fill: 'var(--metrik-fg-muted)', fontSize: 12 }}
                />
                <YAxis
                  allowDecimals={false}
                  tickLine={false}
                  axisLine={false}
                  width={36}
                  tickMargin={4}
                  tick={{ fill: 'var(--metrik-fg-muted)', fontSize: 12 }}
                />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="count" radius={[6, 6, 0, 0]} maxBarSize={56}>
                  {categoriaData.map((d) => (
                    <Cell key={d.categoria} fill={d.color} />
                  ))}
                  <LabelList dataKey="count" position="top" className="fill-fg-muted" fontSize={11} />
                </Bar>
              </BarChart>
            </ChartContainer>
          </div>
        )}
      </Card>

      {/* Grupos asociados */}
      <Card className="p-0 overflow-hidden">
        <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-border">
          <h3 className="text-sm font-semibold text-fg">
            Grupos asociados{' '}
            <span className="text-fg-muted font-normal tabular-nums">({grupos.length})</span>
          </h3>
          <Can permission="catalogs:write">
            <Button
              variant="primary"
              size="sm"
              onClick={() => onAssociate()}
              leftIcon={<span className="material-symbols-outlined text-[16px]">add_link</span>}
            >
              Asociar grupos
            </Button>
          </Can>
        </div>

        {grupos.length === 0 ? (
          <EmptyState
            icon={<span className="material-symbols-outlined text-[28px]">groups</span>}
            title="Sin grupos asociados"
            description="Asocia grupos a este centro con el botón “Asociar grupos”."
            className="py-12"
          />
        ) : (
          <div className="overflow-x-auto">
            <Table stackable>
              <TableHeader>
                <TableRow>
                  <TableHead>Nombre</TableHead>
                  <TableHead>Nro GrupLAC</TableHead>
                  <TableHead>Cód. Minciencias</TableHead>
                  <TableHead>Clasificación</TableHead>
                  <TableHead className="text-right" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {grupos.map((g) => (
                  <TableRow key={g.id}>
                    <TableCell label="Nombre">
                      <Link
                        to={`/grupos/${g.cod_minciencias ?? g.nro_gruplac}`}
                        className="text-sm font-medium text-fg hover:text-primary transition-colors"
                      >
                        {g.nombre}
                      </Link>
                    </TableCell>
                    <TableCell label="Nro GrupLAC" className="text-xs font-mono text-fg-muted tabular-nums">
                      {g.nro_gruplac}
                    </TableCell>
                    <TableCell label="Cód. Minciencias" className="text-xs font-mono text-fg-muted tabular-nums">
                      {g.cod_minciencias ?? '—'}
                    </TableCell>
                    <TableCell label="Clasificación">
                      {g.clasificacion ? (
                        <Badge tone={CATEGORIA_TONE[g.clasificacion] ?? 'neutral'} size="sm">
                          {g.clasificacion}
                        </Badge>
                      ) : (
                        <span className="text-fg-subtle">—</span>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <Can permission="catalogs:write">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-danger hover:text-danger"
                        loading={quitando === g.id}
                        disabled={quitando === g.id}
                        onClick={() => onRemoveGrupo(g.id, g.nombre)}
                        leftIcon={
                          quitando === g.id ? undefined : (
                            <span className="material-symbols-outlined text-[15px]">link_off</span>
                          )
                        }
                      >
                        Quitar
                      </Button>
                      </Can>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </Card>
    </>
  );
};

const CentroDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const centroId = Number(id);

  const [centro, setCentro] = useState<CentroDetalle | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [editOpen, setEditOpen] = useState(false);
  const [asociarOpen, setAsociarOpen] = useState(false);
  const [quitando, setQuitando] = useState<number | null>(null);

  const grupos = centro?.grupos ?? EMPTY_GRUPOS;

  const categoriaData = useMemo(() => buildCentroCategoriaData(grupos), [grupos]);

  const fetchCentro = useCallback(() => {
    if (!centroId) return;
    setIsLoading(true);
    setNotFound(false);
    setError(null);
    api
      .getCentro(centroId)
      .then((data) => setCentro(data))
      .catch((err) => {
        const e = err as { response?: { status?: number } };
        if (e.response?.status === 404) setNotFound(true);
        else setError('No se pudo cargar el centro');
      })
      .finally(() => setIsLoading(false));
  }, [centroId]);

  useEffect(() => {
    fetchCentro();
  }, [fetchCentro]);

  // Pide confirmación con un toast de acción; solo desasocia si el usuario pulsa el botón.
  const handleQuitar = (grupoId: number, nombre: string) => {
    toast(`¿Desasociar "${nombre}"?`, {
      description: 'Dejará de estar asociado a este centro.',
      action: {
        label: 'Desasociar',
        onClick: () => confirmarQuitar(grupoId, nombre),
      },
      classNames: {
        // Acción destructiva: mismo color que `Button variant="danger"` de metrik-ui.
        actionButton: '!bg-danger !text-white hover:!bg-coral-700',
      },
    });
  };

  const confirmarQuitar = async (grupoId: number, nombre: string) => {
    setQuitando(grupoId);
    try {
      await api.desasociarGrupoCentro(centroId, grupoId);
      toast.success(`"${nombre}" desasociado del centro`);
      fetchCentro();
    } catch (err) {
      const e = err as { response?: { status?: number; data?: { detail?: string } } };
      if (e.response?.status === 404) toast.error('Ese grupo no estaba asociado');
      else toast.error(e.response?.data?.detail ?? 'No se pudo desasociar el grupo');
    } finally {
      setQuitando(null);
    }
  };

  // ── Estados de carga / error ────────────────────────────────────────────
  if (isLoading) {
    return (
      <div className="space-y-5">
        <Skeleton className="h-5 w-64" />
        <Card className="p-6 space-y-4">
          <Skeleton className="h-7 w-1/2" />
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-10" />
            ))}
          </div>
        </Card>
        <Card className="p-6">
          <Skeleton className="h-40 w-full" />
        </Card>
      </div>
    );
  }

  if (notFound) {
    return <NotFound />;
  }

  if (error && !centro) {
    return (
      <div className="space-y-5">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate('/grupos/centros')}
          leftIcon={<span className="material-symbols-outlined text-[16px]">arrow_back</span>}
        >
          Volver a centros
        </Button>
        <Alert tone="danger">{error}</Alert>
      </div>
    );
  }

  if (!centro) return null;

  return (
    <div className="space-y-5">
      <CentroOverview
        centro={centro}
        centroId={centroId}
        categoriaData={categoriaData}
        quitando={quitando}
        onEdit={() => setEditOpen(true)}
        onAssociate={() => setAsociarOpen(true)}
        onRemoveGrupo={handleQuitar}
      />

      {/* Editar centro */}
      <CentroFormDialog
        open={editOpen}
        onOpenChange={setEditOpen}
        centro={{ ...centro, grupos_count: centro.grupos_count ?? grupos.length } as Centro}
        onSaved={fetchCentro}
      />

      {/* Asociar grupos */}
      <AsociarGruposDialog
        open={asociarOpen}
        onOpenChange={setAsociarOpen}
        centroId={centroId}
        yaAsociados={grupos.map((g) => g.id)}
        onAsociado={fetchCentro}
      />
    </div>
  );
};

export default CentroDetail;
