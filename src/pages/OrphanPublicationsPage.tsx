import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Button,
  Badge,
  Card,
  Spinner,
  Alert,
  AlertTitle,
  AlertDescription,
  EmptyState,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationPrevious,
  PaginationNext,
  Tooltip,
  TooltipTrigger,
  TooltipContent,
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
import { api } from '../services/api';
import { Can } from '../auth/AuthProvider';
import type {
  PublicationRead,
  PublicationsPaginatedResponse,
  RealignSourcesResult,
} from '../types';

const PAGE_SIZE = 20;

/* ── Badges ───────────────────────────────────────────────────────────────── */

type BadgeTone = 'success' | 'warning' | 'danger' | 'neutral';

const ESTADO_TONE: Record<string, BadgeTone> = {
  Avalado: 'success',
  Revisión: 'warning',
  Rechazado: 'danger',
};

const EstadoBadge: React.FC<{ estado?: string | null }> = ({ estado }) => {
  if (!estado) return <Badge tone="neutral" size="sm">Sin estado</Badge>;
  return <Badge tone={ESTADO_TONE[estado] ?? 'neutral'} size="sm">{estado}</Badge>;
};

const DoiBadge: React.FC<{ doi?: string | null }> = ({ doi }) =>
  doi ? (
    <Badge tone="success" size="sm" className="gap-1">
      <span className="material-symbols-outlined text-[12px]">link</span> Con DOI
    </Badge>
  ) : (
    <Badge tone="neutral" size="sm">Sin DOI</Badge>
  );

/* ── Acción de mantenimiento · Recuperar publicaciones sin fuente ───────────── */

const RealignSourcesAction: React.FC<{ onApplied: () => void }> = ({ onApplied }) => {
  const [open, setOpen] = useState(false);
  const [preview, setPreview] = useState<RealignSourcesResult | null>(null);
  const [previewing, setPreviewing] = useState(false);
  const [applying, setApplying] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const runPreview = async () => {
    setOpen(true);
    setPreview(null);
    setErr(null);
    setPreviewing(true);
    try {
      setPreview(await api.realignSourcesByDoi(true));
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'No se pudo previsualizar');
    } finally {
      setPreviewing(false);
    }
  };

  const apply = async () => {
    setApplying(true);
    setErr(null);
    try {
      const res = await api.realignSourcesByDoi(false);
      toast.success(
        `Listo: ${res.empty_publications_recovered} publicaciones recuperadas, ${res.total_relinked} registros realineados.`,
        { duration: 7000 },
      );
      setOpen(false);
      setPreview(null);
      onApplied();
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'No se pudo aplicar la realineación';
      setErr(msg);
      toast.error(msg);
    } finally {
      setApplying(false);
    }
  };

  const sources = preview ? Object.entries(preview.relinked_by_source) : [];
  const nothingToDo = !!preview && preview.total_relinked === 0;

  return (
    <>
      <Can permission="publications:write">
        <Button
          variant="outline"
          onClick={runPreview}
          leftIcon={<span className="material-symbols-outlined text-[16px]">healing</span>}
        >
          Recuperar publicaciones sin fuente
        </Button>
      </Can>

      <Dialog open={open} onOpenChange={(o) => { if (!applying) setOpen(o); }}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Recuperar publicaciones sin fuente</DialogTitle>
            <DialogDescription>
              Re-vincula registros de fuente al canónico correcto por DOI exacto. Operación idempotente:
              previsualiza el impacto antes de aplicar.
            </DialogDescription>
          </DialogHeader>

          {previewing ? (
            <div className="flex flex-col items-center justify-center gap-3 py-10">
              <Spinner size="lg" />
              <p className="text-sm text-fg-muted">Calculando previsualización…</p>
            </div>
          ) : err && !preview ? (
            <Alert tone="danger">
              <AlertTitle>No se pudo previsualizar</AlertTitle>
              <AlertDescription>{err}</AlertDescription>
            </Alert>
          ) : nothingToDo ? (
            <EmptyState
              icon={<span className="material-symbols-outlined text-[28px] text-success">task_alt</span>}
              title="No hay publicaciones por recuperar"
              description="Ningún registro de fuente requiere realineación."
            />
          ) : preview ? (
            <div className="space-y-4">
              {/* Resumen */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <Stat value={preview.empty_publications_recovered} label="Pubs recuperadas" highlight />
                <Stat value={preview.total_relinked} label="Registros realineados" />
                <Stat value={preview.canonicals_affected} label="Canónicos afectados" />
                <Stat value={preview.ambiguous_dois_skipped} label="DOIs ambiguos (omitidos)" />
              </div>

              <p className="text-[13px] text-fg-muted">
                Se recuperarán <span className="font-semibold text-fg">{preview.empty_publications_recovered}</span>{' '}
                publicaciones sin fuente y se realinearán{' '}
                <span className="font-semibold text-fg">{preview.total_relinked}</span> registros.
              </p>

              {/* Desglose por fuente */}
              {sources.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {sources.map(([src, n]) => (
                    <Badge key={src} tone="neutral" size="sm">
                      <span className="capitalize">{src}</span>: {n}
                    </Badge>
                  ))}
                </div>
              )}

              {/* Muestra de movimientos */}
              {preview.sample_moves.length > 0 && (
                <div>
                  <p className="mb-1.5 text-[11px] uppercase tracking-widest font-medium text-fg-subtle">
                    Muestra de movimientos ({preview.sample_moves.length})
                  </p>
                  <div className="max-h-64 overflow-y-auto rounded-lg border border-border">
                    <Table stackable>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Fuente</TableHead>
                          <TableHead>DOI</TableHead>
                          <TableHead>De canónico</TableHead>
                          <TableHead>A canónico</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {preview.sample_moves.map((m, i) => (
                          <TableRow key={`${m.source}-${m.record_id}-${i}`}>
                            <TableCell label="Fuente">
                              <span className="capitalize text-[13px]">{m.source}</span>
                            </TableCell>
                            <TableCell label="DOI" className="font-mono text-[12px] text-fg-muted">
                              {m.doi}
                            </TableCell>
                            <TableCell label="De canónico" className="font-mono text-[12px] tabular-nums">
                              #{m.from_canonical}
                            </TableCell>
                            <TableCell label="A canónico" className="font-mono text-[12px] tabular-nums">
                              <span className="inline-flex items-center gap-1 text-primary">
                                <span className="material-symbols-outlined text-[13px]">arrow_forward</span>
                                #{m.to_canonical}
                              </span>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </div>
              )}

              {/* Aviso de operación masiva */}
              <Alert tone="warning">
                <AlertDescription>
                  Al aplicar se modificarán datos de forma masiva. La operación es segura (match por DOI
                  exacto) e idempotente, pero confirma antes de continuar.
                </AlertDescription>
              </Alert>
            </div>
          ) : null}

          <DialogFooter>
            <Button variant="ghost" onClick={() => setOpen(false)} disabled={applying}>
              {nothingToDo ? 'Cerrar' : 'Cancelar'}
            </Button>
            {preview && !nothingToDo && (
              <Button
                variant="primary"
                onClick={apply}
                loading={applying}
                disabled={applying}
                leftIcon={<span className="material-symbols-outlined text-[16px]">check</span>}
              >
                {applying ? 'Aplicando…' : 'Aplicar cambios'}
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

const Stat: React.FC<{ value: number; label: string; highlight?: boolean }> = ({ value, label, highlight }) => (
  <div className={`rounded-lg border px-3 py-2.5 ${highlight ? 'border-primary/30 bg-primary-soft/50' : 'border-border bg-surface-muted/40'}`}>
    <p className={`text-xl font-bold tabular-nums ${highlight ? 'text-primary' : 'text-fg'}`}>{value.toLocaleString()}</p>
    <p className="text-[11px] text-fg-subtle leading-tight mt-0.5">{label}</p>
  </div>
);

/* ── Row actions state ──────────────────────────────────────────────────────── */

interface RowState {
  enriching: boolean;
  rejecting: boolean;
  enrichResult?: string;
  rejected?: boolean;
}

const OrphanRow: React.FC<{
  pub: PublicationRead;
  rowState: RowState;
  onEnrich: () => void;
  onReject: () => void;
}> = ({ pub, rowState, onEnrich, onReject }) => {
  const estadoNombre = (pub.estado as { nombre?: string } | null)?.nombre ?? null;
  const canReject = !rowState.rejected && estadoNombre !== 'Rechazado';

  return (
    <TableRow className={rowState.rejected ? 'opacity-40' : undefined}>
      {/* Título / DOI */}
      <TableCell label="Título">
        <p className="text-sm font-semibold text-fg line-clamp-2 leading-snug">{pub.title}</p>
        {pub.doi && (
          <a
            href={`https://doi.org/${pub.doi}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-0.5 flex w-fit items-center gap-0.5 font-mono text-[11px] text-primary hover:underline"
          >
            {pub.doi}
            <span className="material-symbols-outlined text-[11px]">open_in_new</span>
          </a>
        )}
        {rowState.enrichResult && (
          <p className="mt-1 flex items-center gap-1 text-[11px] font-medium text-success">
            <span className="material-symbols-outlined text-[12px]">check</span>
            {rowState.enrichResult}
          </p>
        )}
      </TableCell>

      {/* Año */}
      <TableCell label="Año" className="whitespace-nowrap text-sm text-fg-muted">
        {pub.publication_year ?? '—'}
      </TableCell>

      {/* Tipo */}
      <TableCell label="Tipo" className="text-xs text-fg-muted">
        {pub.publication_type ?? '—'}
      </TableCell>

      {/* DOI */}
      <TableCell label="DOI">
        <DoiBadge doi={pub.doi} />
      </TableCell>

      {/* Estado */}
      <TableCell label="Estado">
        <EstadoBadge estado={rowState.rejected ? 'Rechazado' : estadoNombre} />
      </TableCell>

      {/* Acciones */}
      <TableCell label="Acciones">
        <div className="flex items-center gap-1.5">
          <Can permission="publications:write">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={onEnrich}
                  loading={rowState.enriching}
                  disabled={rowState.enriching || rowState.rejected || !!rowState.enrichResult}
                  leftIcon={<span className="material-symbols-outlined text-[14px]">bolt</span>}
                >
                  Enriquecer
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                {pub.doi
                  ? 'Enriquecer desde fuentes externas'
                  : 'Sin DOI: el enriquecimiento puede no encontrar datos'}
              </TooltipContent>
            </Tooltip>
          </Can>

          {canReject && (
            <Can permission="publications:state">
              <Button
                variant="ghost"
                size="sm"
                onClick={onReject}
                loading={rowState.rejecting}
                disabled={rowState.rejecting || rowState.enriching}
                className="text-danger hover:text-danger"
                leftIcon={<span className="material-symbols-outlined text-[14px]">close</span>}
              >
                Rechazar
              </Button>
            </Can>
          )}

          <Button
            variant="ghost"
            size="icon"
            asChild
            title="Ver detalle"
            aria-label="Ver detalle"
          >
            <a href={`/productos/${pub.id}`} target="_blank" rel="noopener noreferrer">
              <span className="material-symbols-outlined text-[16px]">open_in_new</span>
            </a>
          </Button>
        </div>
      </TableCell>
    </TableRow>
  );
};

/* ── Page ───────────────────────────────────────────────────────────────────── */

export default function OrphanPublicationsPage() {
  const navigate = useNavigate();

  const [pubs, setPubs] = useState<PublicationRead[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [rowStates, setRowStates] = useState<Record<number, RowState>>({});

  // Operación de mantenimiento: visible solo para rol admin.
  const [isAdmin, setIsAdmin] = useState(false);
  useEffect(() => {
    api
      .getCurrentUser()
      .then((u) => setIsAdmin(/admin/i.test(String(u?.role ?? ''))))
      .catch(() => setIsAdmin(false));
  }, []);

  const setRowState = (id: number, patch: Partial<RowState>) => {
    setRowStates((prev) => {
      const base = prev[id] ?? { enriching: false, rejecting: false };
      return { ...prev, [id]: { ...base, ...patch } };
    });
  };

  const loadPage = useCallback(async (p: number) => {
    setLoading(true);
    setError(null);
    try {
      const data: PublicationsPaginatedResponse = await api.getOrphanPublications({
        page: p,
        page_size: PAGE_SIZE,
      });
      setPubs(data.items);
      setTotal(data.total);
      setPage(p);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cargar publicaciones');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPage(1);
  }, [loadPage]);

  const handleEnrich = async (pub: PublicationRead) => {
    setRowState(pub.id, { enriching: true });
    try {
      const result = await api.enrichPublication(pub.id);
      const changes = result?.enrichment?.total_changes ?? 0;
      const msg = changes > 0 ? `${changes} campo(s) actualizados` : 'Sin cambios nuevos';
      setRowState(pub.id, { enriching: false, enrichResult: msg });
      toast.success(`Publicación ${pub.id} enriquecida: ${msg}`);
    } catch (err) {
      setRowState(pub.id, { enriching: false });
      toast.error(err instanceof Error ? err.message : 'No se pudo enriquecer');
    }
  };

  const handleReject = async (pub: PublicationRead) => {
    setRowState(pub.id, { rejecting: true });
    try {
      await api.updatePublicationEstadoStr(pub.id, 'Rechazado');
      setRowState(pub.id, { rejecting: false, rejected: true });
      toast.success(`Publicación ${pub.id} rechazada`);
    } catch (err) {
      setRowState(pub.id, { rejecting: false });
      toast.error(err instanceof Error ? err.message : 'No se pudo rechazar');
    }
  };

  const totalPages = Math.ceil(total / PAGE_SIZE);
  const hasDoi = pubs.filter((p) => p.doi).length;
  const noDoi = pubs.length - hasDoi;

  // Ventana de páginas visible (máx 5).
  const pageNumbers = Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
    if (totalPages <= 5) return i + 1;
    if (page <= 3) return i + 1;
    if (page >= totalPages - 2) return totalPages - 4 + i;
    return page - 2 + i;
  });

  return (
    <div className="space-y-5">
      {/* Back */}
      <Button
        variant="link"
        onClick={() => navigate('/calidad')}
        className="h-auto px-0 text-fg-muted hover:text-fg"
        leftIcon={<span className="material-symbols-outlined text-[16px]">arrow_back</span>}
      >
        Calidad de Datos
      </Button>

      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-fg">Canónicos huérfanos</h1>
          <p className="mt-1 text-sm text-fg-muted">
            Publicaciones canónicas sin registros fuente vinculados
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {isAdmin && <RealignSourcesAction onApplied={() => loadPage(page)} />}
          <Button
            variant="secondary"
            onClick={() => loadPage(page)}
            loading={loading}
            disabled={loading}
            leftIcon={<span className="material-symbols-outlined text-[16px]">refresh</span>}
          >
            Actualizar
          </Button>
        </div>
      </div>

      {/* Summary */}
      {!loading && pubs.length > 0 && (
        <div className="grid grid-cols-3 gap-3">
          <Card className="p-4">
            <p className="text-2xl font-bold tabular-nums text-fg">{total}</p>
            <p className="mt-0.5 text-xs font-medium text-fg-muted">Total huérfanos</p>
          </Card>
          <Card className="p-4">
            <p className="text-2xl font-bold tabular-nums text-success">{hasDoi}</p>
            <p className="mt-0.5 text-xs font-medium text-fg-muted">Con DOI (más fácil)</p>
          </Card>
          <Card className="p-4">
            <p className="text-2xl font-bold tabular-nums text-fg-muted">{noDoi}</p>
            <p className="mt-0.5 text-xs font-medium text-fg-muted">Sin DOI (difícil)</p>
          </Card>
        </div>
      )}

      {/* Info note */}
      <Alert tone="info">
        <AlertDescription>
          Los canónicos con <strong>DOI</strong> pueden enriquecerse automáticamente desde OpenAlex o
          Scopus. Los que no tienen DOI requieren revisión manual o pueden rechazarse si el registro no
          es válido.
        </AlertDescription>
      </Alert>

      {/* Error */}
      {error && (
        <Alert tone="danger">
          <AlertTitle>Error al cargar publicaciones</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Table / states */}
      {loading ? (
        <Card className="flex flex-col items-center justify-center gap-3 py-16">
          <Spinner size="lg" />
          <p className="text-sm text-fg-muted">Cargando publicaciones huérfanas…</p>
        </Card>
      ) : pubs.length === 0 && !error ? (
        <Card className="py-8">
          <EmptyState
            icon={<span className="material-symbols-outlined text-[32px] text-success">task_alt</span>}
            title="No hay canónicos huérfanos"
            description="Todos los canónicos tienen registros fuente vinculados."
          />
        </Card>
      ) : pubs.length > 0 ? (
        <Card className="overflow-hidden p-0">
          <div className="overflow-x-auto">
            <Table stackable>
              <TableHeader>
                <TableRow>
                  <TableHead>Título / DOI</TableHead>
                  <TableHead className="whitespace-nowrap">Año</TableHead>
                  <TableHead>Tipo</TableHead>
                  <TableHead>DOI</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead>Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pubs.map((pub) => (
                  <OrphanRow
                    key={pub.id}
                    pub={pub}
                    rowState={rowStates[pub.id] ?? { enriching: false, rejecting: false }}
                    onEnrich={() => handleEnrich(pub)}
                    onReject={() => handleReject(pub)}
                  />
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border px-4 py-3">
              <p className="text-xs text-fg-muted">
                Página {page} de {totalPages} · {total} total
              </p>
              <Pagination className="mx-0 w-auto">
                <PaginationContent>
                  <PaginationItem>
                    <PaginationPrevious
                      href="#"
                      aria-disabled={page === 1 || loading}
                      className={page === 1 || loading ? 'pointer-events-none opacity-40' : ''}
                      onClick={(e) => { e.preventDefault(); if (page > 1) loadPage(page - 1); }}
                    />
                  </PaginationItem>
                  {pageNumbers.map((n) => (
                    <PaginationItem key={n}>
                      <PaginationLink
                        href="#"
                        isActive={n === page}
                        onClick={(e) => { e.preventDefault(); if (n !== page) loadPage(n); }}
                      >
                        {n}
                      </PaginationLink>
                    </PaginationItem>
                  ))}
                  <PaginationItem>
                    <PaginationNext
                      href="#"
                      aria-disabled={page === totalPages || loading}
                      className={page === totalPages || loading ? 'pointer-events-none opacity-40' : ''}
                      onClick={(e) => { e.preventDefault(); if (page < totalPages) loadPage(page + 1); }}
                    />
                  </PaginationItem>
                </PaginationContent>
              </Pagination>
            </div>
          )}
        </Card>
      ) : null}
    </div>
  );
}
