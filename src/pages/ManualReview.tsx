import React, { useState, useEffect, useCallback } from 'react';
import {
  Button,
  Badge,
  Card,
  Alert,
  AlertTitle,
  AlertDescription,
  EmptyState,
  Spinner,
  Skeleton,
  Input,
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
  Tabs,
  TabsList,
  TabsTrigger,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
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
import type { ActionItem, ActionGroup, BulkResolveResult } from '../types';
import ComparisonModal from '../components/sections/ComparisonModal';

/* ── Score normalisation ────────────────────────────────────────────────────── */

function normaliseScore(raw: number | null): number | null {
  if (raw === null) return null;
  return raw > 1 ? raw / 100 : raw;
}

function renderScore(raw: number | null): { pct: number; toneClass: string } | null {
  const score = normaliseScore(raw);
  if (score === null) return null;
  const pct = Math.round(score * 100);
  if (score >= 0.92) return { pct, toneClass: 'text-success' };
  if (score >= 0.8) return { pct, toneClass: 'text-warning' };
  return { pct, toneClass: 'text-danger' };
}

/* ── Source labels / dots ───────────────────────────────────────────────────── */

const SOURCE_LABEL: Record<string, string> = {
  scopus: 'Scopus', openalex: 'OpenAlex', wos: 'WoS', cvlac: 'CvLAC', datos_abiertos: 'Datos Ab.',
};
const SOURCE_DOT: Record<string, string> = {
  scopus: 'bg-blue-500', openalex: 'bg-emerald-500', wos: 'bg-amber-500',
  cvlac: 'bg-violet-500', datos_abiertos: 'bg-slate-400',
};
const srcLabel = (s: string) => SOURCE_LABEL[s?.toLowerCase()] ?? s;
const srcDot = (s: string) => SOURCE_DOT[s?.toLowerCase()] ?? 'bg-slate-400';

const SOURCE_OPTIONS = ['scopus', 'openalex', 'wos', 'cvlac', 'datos_abiertos'];

type TabStatus = 'manual_review' | 'pending' | 'rejected';
const TAB_LABELS: Record<TabStatus, string> = {
  manual_review: 'Por revisar',
  pending: 'Pendientes',
  rejected: 'Rechazados',
};

const MS: React.FC<{ name: string; size?: number; className?: string }> = ({ name, size = 16, className }) => (
  <span className={`material-symbols-outlined ${className ?? ''}`} style={{ fontSize: size }}>{name}</span>
);

/* ── Confirm dialog ─────────────────────────────────────────────────────────── */

const ConfirmDialog: React.FC<{
  open: boolean;
  onOpenChange: (o: boolean) => void;
  title: string;
  description: string;
  confirmLabel: string;
  danger?: boolean;
  onPreview?: () => void;
  onConfirm: () => void;
}> = ({ open, onOpenChange, title, description, confirmLabel, danger, onPreview, onConfirm }) => (
  <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent className="max-w-md">
      <DialogHeader>
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription>{description}</DialogDescription>
      </DialogHeader>
      <DialogFooter>
        <Button variant="ghost" onClick={() => onOpenChange(false)}>Cancelar</Button>
        {onPreview && <Button variant="outline" onClick={onPreview}>Ver previa</Button>}
        <Button variant={danger ? 'danger' : 'primary'} onClick={onConfirm}>{confirmLabel}</Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
);

/* ── Bulk preview dialog ────────────────────────────────────────────────────── */

const BulkPreviewDialog: React.FC<{
  open: boolean;
  result: BulkResolveResult | null;
  loading: boolean;
  onClose: () => void;
  onConfirm: () => void;
}> = ({ open, result, loading, onClose, onConfirm }) => {
  const empty = !!result && result.linked === 0 && result.rejected === 0 && result.reset === 0;
  const stats = result
    ? [
        { n: result.linked, label: 'Se vincularán', cls: 'text-success' },
        { n: result.rejected, label: 'Se rechazarán', cls: 'text-danger' },
        { n: result.reset, label: 'Se re-procesarán', cls: 'text-primary' },
        { n: result.skipped, label: 'Se omitirán (score bajo)', cls: 'text-fg-muted' },
      ]
    : [];

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o && !loading) onClose(); }}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Vista previa</DialogTitle>
          <DialogDescription>dry_run — ningún dato modificado todavía</DialogDescription>
        </DialogHeader>

        {result && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              {stats.map(({ n, label, cls }) => (
                <Card key={label} className="px-4 py-3">
                  <div className={`text-2xl font-bold tabular-nums ${cls}`}>{n}</div>
                  <div className="mt-0.5 text-[11px] text-fg-muted">{label}</div>
                </Card>
              ))}
            </div>
            {empty && (
              <Alert tone="warning">
                <AlertDescription>
                  Ningún registro cumple los criterios. Ajusta el score o la fuente.
                </AlertDescription>
              </Alert>
            )}
          </div>
        )}

        <DialogFooter>
          <Button variant="ghost" onClick={onClose} disabled={loading}>Cancelar</Button>
          <Button
            variant="primary"
            onClick={onConfirm}
            loading={loading}
            disabled={loading || empty}
            leftIcon={<MS name="play_arrow" />}
          >
            Confirmar y ejecutar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

/* ── Table row ──────────────────────────────────────────────────────────────── */

const ItemRow: React.FC<{
  item: ActionItem;
  resolving: boolean;
  tab: TabStatus;
  onResolve: (item: ActionItem, action: 'link' | 'reject' | 'reset_pending', canonicalId?: number) => void;
  onCompare: (item: ActionItem) => void;
}> = ({ item, resolving, tab, onResolve, onCompare }) => {
  const score = renderScore(item.match_score);
  const isManual = tab === 'manual_review';
  const isPending = tab === 'pending';

  return (
    <TableRow className="cursor-pointer group" onClick={() => onCompare(item)}>
      <TableCell label="Fuente">
        <div className="flex items-center gap-1.5">
          <span className={`h-2 w-2 shrink-0 rounded-full ${srcDot(item.source_name)}`} />
          <span className="text-[12px] font-semibold text-fg-muted">{srcLabel(item.source_name)}</span>
        </div>
      </TableCell>

      <TableCell label="Título">
        <p className="line-clamp-1 text-[13px] font-medium leading-snug text-fg" title={item.title}>
          {item.title}
        </p>
        {item.suggested_canonical_title && (
          <p className="mt-0.5 line-clamp-1 text-[11px] text-fg-subtle" title={item.suggested_canonical_title}>
            → {item.suggested_canonical_title}
          </p>
        )}
      </TableCell>

      <TableCell label="DOI">
        {item.doi ? (
          <a
            href={`https://doi.org/${item.doi}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="text-[11px] text-primary hover:underline"
          >
            {item.doi.length > 22 ? `${item.doi.slice(0, 22)}…` : item.doi}
          </a>
        ) : (
          <span className="text-[11px] text-fg-subtle">—</span>
        )}
      </TableCell>

      <TableCell label="Año" className="text-[12px] text-fg-muted">
        {item.publication_year ?? '—'}
      </TableCell>

      <TableCell label="Score">
        {score ? (
          <span className={`text-[13px] font-bold tabular-nums ${score.toneClass}`}>{score.pct}%</span>
        ) : (
          <span className="text-[12px] text-fg-subtle">—</span>
        )}
      </TableCell>

      <TableCell label="Acciones" className="text-right" onClick={(e) => e.stopPropagation()}>
        {resolving ? (
          <Spinner size="sm" />
        ) : (
          <div className="flex items-center justify-end gap-0.5">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="icon" aria-label="Ver comparación" onClick={() => onCompare(item)}>
                  <MS name="visibility" size={15} />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Ver comparación</TooltipContent>
            </Tooltip>

            <Can permission="publications:write">
              {isManual && item.suggested_canonical_id && (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-success hover:text-success"
                      aria-label="Vincular"
                      onClick={() => onResolve(item, 'link', item.suggested_canonical_id!)}
                    >
                      <MS name="check_circle" size={15} />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Vincular con #{item.suggested_canonical_id}</TooltipContent>
                </Tooltip>
              )}

              {(isManual || isPending) && (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-danger hover:text-danger"
                      aria-label="Rechazar"
                      onClick={() => onResolve(item, 'reject')}
                    >
                      <MS name="cancel" size={15} />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Rechazar</TooltipContent>
                </Tooltip>
              )}

              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="ghost" size="icon" aria-label="Re-encolar" onClick={() => onResolve(item, 'reset_pending')}>
                    <MS name="refresh" size={15} />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Re-encolar</TooltipContent>
              </Tooltip>
            </Can>
          </div>
        )}
      </TableCell>
    </TableRow>
  );
};

const SkeletonRow: React.FC = () => (
  <TableRow>
    {[80, 260, 130, 44, 52, 100].map((w, i) => (
      <TableCell key={i}>
        <Skeleton className="h-2.5 rounded" style={{ width: w }} />
      </TableCell>
    ))}
  </TableRow>
);

/* ── Main ───────────────────────────────────────────────────────────────────── */

const ManualReview: React.FC = () => {
  const [groups, setGroups] = useState<ActionGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [tab, setTab] = useState<TabStatus>('manual_review');
  const [resolving, setResolving] = useState<Set<number>>(new Set());

  // Comparison modal
  const [compareItem, setCompareItem] = useState<ActionItem | null>(null);
  const [compareOpen, setCompareOpen] = useState(false);

  // Bulk controls
  const [bulkSource, setBulkSource] = useState('');
  const [bulkScore, setBulkScore] = useState(90);
  const [bulkLoading, setBulkLoading] = useState(false);
  const [previewResult, setPreviewResult] = useState<BulkResolveResult | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [pendingAction, setPendingAction] = useState<'link_suggested' | 'reject_all' | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const getGroup = (s: TabStatus) => groups.find((g) => g.status === s);
  const items = getGroup(tab)?.items ?? [];
  const counts = {
    manual_review: getGroup('manual_review')?.count ?? 0,
    pending: getGroup('pending')?.count ?? 0,
    rejected: getGroup('rejected')?.count ?? 0,
  };

  const fetchQueue = useCallback(async () => {
    setLoading(true);
    setFetchError(null);
    try {
      const data = await api.getActionQueue({ limit: 100 });
      setGroups(Array.isArray(data?.groups) ? data.groups : []);
    } catch (e) {
      setFetchError(e instanceof Error ? e.message : 'Error de red');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchQueue(); }, [fetchQueue]);

  const resolveItem = useCallback(async (
    item: ActionItem,
    action: 'link' | 'reject' | 'reset_pending',
    canonicalId?: number,
  ) => {
    setResolving((p) => new Set([...p, item.id]));
    setGroups((prev) =>
      prev.map((g) =>
        g.status === tab ? { ...g, items: g.items.filter((i) => i.id !== item.id), count: g.count - 1 } : g,
      ),
    );
    try {
      await api.resolveExternalRecord(item.source_name, item.id, { action, canonical_id: canonicalId });
      toast.success(
        { link: 'Registro vinculado', reject: 'Registro rechazado', reset_pending: 'Re-encolado para procesamiento' }[action] ?? 'Listo',
      );
    } catch (e) {
      setGroups((prev) =>
        prev.map((g) => (g.status === tab ? { ...g, items: [...g.items, item], count: g.count + 1 } : g)),
      );
      toast.error(e instanceof Error ? e.message : 'Error desconocido');
    } finally {
      setResolving((p) => { const n = new Set(p); n.delete(item.id); return n; });
    }
  }, [tab]);

  const bulkPreview = useCallback(async (action: 'link_suggested' | 'reject_all') => {
    setBulkLoading(true);
    try {
      const r: BulkResolveResult = await api.bulkResolve({
        action, min_score: bulkScore / 100, source: bulkSource || null, dry_run: true,
      });
      setPreviewResult(r);
      setPendingAction(action);
      setPreviewOpen(true);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Error');
    } finally {
      setBulkLoading(false);
    }
  }, [bulkScore, bulkSource]);

  const bulkConfirm = useCallback(async () => {
    if (!pendingAction) return;
    setBulkLoading(true);
    setPreviewOpen(false);
    setConfirmOpen(false);
    try {
      const r: BulkResolveResult = await api.bulkResolve({
        action: pendingAction, min_score: bulkScore / 100, source: bulkSource || null, dry_run: false,
      });
      toast.success(
        {
          link_suggested: `Vinculados: ${r.linked}  ·  Omitidos: ${r.skipped}`,
          reject_all: `Rechazados: ${r.rejected}`,
        }[pendingAction] ?? 'Listo',
      );
      await fetchQueue();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Error');
    } finally {
      setBulkLoading(false);
      setPendingAction(null);
      setPreviewResult(null);
    }
  }, [pendingAction, bulkScore, bulkSource, fetchQueue]);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-fg">Revisión Manual</h1>
          <p className="mt-1 text-[13px] text-fg-muted">
            Por revisar: <strong className="text-fg">{counts.manual_review}</strong>
            {' · '}Pendientes: <strong className="text-fg-muted">{counts.pending}</strong>
            {' · '}Rechazados: <strong className="text-fg-subtle">{counts.rejected}</strong>
          </p>
        </div>
        <Button
          variant="secondary"
          onClick={fetchQueue}
          loading={loading}
          disabled={loading}
          leftIcon={<MS name="refresh" />}
        >
          Actualizar
        </Button>
      </div>

      {/* Error */}
      {fetchError && (
        <Alert tone="danger">
          <AlertTitle>No se pudo cargar la cola</AlertTitle>
          <AlertDescription>{fetchError}</AlertDescription>
        </Alert>
      )}

      {/* Tabs + bulk toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs value={tab} onValueChange={(v) => setTab(v as TabStatus)}>
          <TabsList variant="pill">
            {(['manual_review', 'pending', 'rejected'] as TabStatus[]).map((s) => (
              <TabsTrigger key={s} value={s} className="gap-1.5">
                {TAB_LABELS[s]}
                {counts[s] > 0 && <Badge tone={tab === s ? 'primary' : 'neutral'} size="sm">{counts[s]}</Badge>}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        <div className="flex flex-wrap items-center gap-2">
          <Select
            value={bulkSource || 'all'}
            onValueChange={(v) => setBulkSource(v === 'all' ? '' : v)}
          >
            <SelectTrigger className="h-9 w-40"><SelectValue placeholder="Todas las fuentes" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas las fuentes</SelectItem>
              {SOURCE_OPTIONS.map((s) => <SelectItem key={s} value={s}>{srcLabel(s)}</SelectItem>)}
            </SelectContent>
          </Select>

          <div className="flex items-center gap-1.5 text-[12px] text-fg-muted">
            <span>≥</span>
            <Input
              type="number"
              min={0}
              max={100}
              value={bulkScore}
              onChange={(e) => setBulkScore(Math.max(0, Math.min(100, Number(e.target.value) || 0)))}
              className="w-16 text-center"
            />
            <span>%</span>
          </div>

          <Can permission="publications:write">
            <Button
              variant="outline"
              onClick={() => bulkPreview('link_suggested')}
              loading={bulkLoading}
              disabled={bulkLoading}
              leftIcon={<MS name="link" size={15} />}
            >
              Vincular en masa
            </Button>
            <Button
              variant="outline"
              className="text-danger hover:text-danger"
              onClick={() => { setPendingAction('reject_all'); setConfirmOpen(true); }}
              disabled={bulkLoading}
              leftIcon={<MS name="cancel" size={15} />}
            >
              Rechazar todos
            </Button>
          </Can>
        </div>
      </div>

      {/* Table */}
      <Card className="overflow-hidden p-0">
        <div className="overflow-x-auto">
          <Table stackable>
            <TableHeader>
              <TableRow>
                <TableHead>Fuente</TableHead>
                <TableHead>Título</TableHead>
                <TableHead>DOI</TableHead>
                <TableHead>Año</TableHead>
                <TableHead>Score</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading && items.length === 0
                ? Array.from({ length: 6 }).map((_, i) => <SkeletonRow key={i} />)
                : items.map((item) => (
                    <ItemRow
                      key={item.id}
                      item={item}
                      resolving={resolving.has(item.id)}
                      tab={tab}
                      onResolve={resolveItem}
                      onCompare={(i) => { setCompareItem(i); setCompareOpen(true); }}
                    />
                  ))}
            </TableBody>
          </Table>
        </div>

        {!loading && items.length === 0 && (
          <EmptyState
            className="py-16"
            icon={<MS name="inbox" size={32} />}
            title="Sin registros"
            description={tab === 'manual_review' ? 'No hay registros pendientes de revisión.' : 'Esta sección está vacía.'}
          />
        )}

        {!loading && items.length > 0 && (
          <div className="flex items-center justify-between border-t border-border bg-surface-muted/40 px-4 py-2.5">
            <span className="text-[11px] text-fg-subtle">
              {items.length} de {getGroup(tab)?.count ?? items.length} registros
            </span>
            <span className="text-[11px] text-fg-subtle">Clic en una fila para ver la comparación</span>
          </div>
        )}
      </Card>

      {/* Comparison modal */}
      <ComparisonModal
        item={compareItem}
        isOpen={compareOpen}
        onClose={() => setCompareOpen(false)}
        resolving={compareItem ? resolving.has(compareItem.id) : false}
        onResolve={resolveItem}
        onNavigate={(id) => { setCompareOpen(false); window.location.href = `/productos/${id}`; }}
      />

      {/* Bulk preview */}
      <BulkPreviewDialog
        open={previewOpen}
        result={previewResult}
        loading={bulkLoading}
        onClose={() => { setPreviewOpen(false); setPreviewResult(null); }}
        onConfirm={bulkConfirm}
      />

      {/* Reject all confirm */}
      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Rechazar todos"
        description={`Fuente: ${bulkSource ? srcLabel(bulkSource) : 'Todas'} · Score ≥ ${bulkScore}%. Esta acción marcará los registros como rechazados.`}
        confirmLabel="Rechazar"
        danger
        onPreview={() => { setConfirmOpen(false); bulkPreview('reject_all'); }}
        onConfirm={() => { setConfirmOpen(false); setPendingAction('reject_all'); bulkConfirm(); }}
      />
    </div>
  );
};

export default ManualReview;
