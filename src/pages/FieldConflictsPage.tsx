import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Button,
  Badge,
  Card,
  Alert,
  AlertTitle,
  AlertDescription,
  EmptyState,
  Progress,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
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
import type { PublicationDetailRead, FieldConflictsMap } from '../types';

const MAX_SCAN = 300;

interface ConflictResult {
  id: number;
  title: string;
  doi?: string | null;
  year?: number | null;
  estado?: string | null;
  field_conflicts: FieldConflictsMap;
}

/* ── Badges ───────────────────────────────────────────────────────────────── */

const ESTADO_TONE: Record<string, 'success' | 'warning' | 'danger'> = {
  Avalado: 'success',
  Revisión: 'warning',
  Rechazado: 'danger',
};

const EstadoBadge: React.FC<{ estado?: string | null }> = ({ estado }) => {
  if (!estado) return <Badge tone="neutral" size="sm">Sin estado</Badge>;
  return <Badge tone={ESTADO_TONE[estado] ?? 'warning'} size="sm">{estado}</Badge>;
};

const ConflictFieldRow: React.FC<{ fieldName: string; sources: Record<string, string> }> = ({
  fieldName,
  sources,
}) => (
  <div className="rounded-lg border border-warning/30 bg-warning/5 p-3 text-xs">
    <p className="mb-2 text-[10px] font-bold uppercase tracking-wide text-warning">Campo: {fieldName}</p>
    <div className="space-y-1.5">
      {Object.entries(sources).map(([source, value]) => (
        <div key={source} className="flex items-start gap-2">
          <Badge tone="warning" size="sm" className="flex-shrink-0 font-mono">{source}</Badge>
          <span className="break-all font-mono text-fg-muted">{value}</span>
        </div>
      ))}
    </div>
  </div>
);

/* ── Detail Modal ─────────────────────────────────────────────────────────── */

const DetailModal: React.FC<{
  pub: ConflictResult | null;
  isOpen: boolean;
  onClose: () => void;
  onMarkRevision: (id: number) => Promise<void>;
  marking: boolean;
}> = ({ pub, isOpen, onClose, onMarkRevision, marking }) => {
  const conflictEntries = pub ? Object.entries(pub.field_conflicts) : [];

  return (
    <Dialog open={isOpen} onOpenChange={(o) => { if (!o && !marking) onClose(); }}>
      <DialogContent className="max-w-2xl">
        {pub && (
          <>
            <DialogHeader>
              <DialogTitle>Conflictos — ID {pub.id}</DialogTitle>
              <DialogDescription>{pub.title}</DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              {/* Meta */}
              <div className="flex flex-wrap items-center gap-3">
                <EstadoBadge estado={pub.estado} />
                {pub.doi && (
                  <a
                    href={`https://doi.org/${pub.doi}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 font-mono text-xs text-primary hover:underline"
                  >
                    {pub.doi}
                    <span className="material-symbols-outlined text-[12px]">open_in_new</span>
                  </a>
                )}
                {pub.year && <span className="text-xs text-fg-muted">{pub.year}</span>}
              </div>

              {/* Conflict fields */}
              <div className="space-y-2">
                <p className="text-xs font-medium uppercase tracking-wider text-fg-subtle">
                  {conflictEntries.length} campo(s) en conflicto
                </p>
                {conflictEntries.map(([field, sources]) => (
                  <ConflictFieldRow key={field} fieldName={field} sources={sources} />
                ))}
              </div>

              <p className="text-xs text-fg-subtle">
                El valor actual del canónico corresponde a la primera fuente ingestada.
              </p>
            </div>

            <DialogFooter>
              <Button variant="ghost" asChild>
                <a href={`/productos/${pub.id}`} target="_blank" rel="noopener noreferrer">
                  <span className="material-symbols-outlined text-[16px]">open_in_new</span>
                  Ver detalle
                </a>
              </Button>
              {pub.estado !== 'Revisión' && (
                <Can permission="publications:state">
                  <Button
                    variant="primary"
                    onClick={() => onMarkRevision(pub.id)}
                    loading={marking}
                    disabled={marking}
                    leftIcon={<span className="material-symbols-outlined text-[16px]">warning</span>}
                  >
                    Marcar en Revisión
                  </Button>
                </Can>
              )}
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
};

/* ── Row ───────────────────────────────────────────────────────────────────── */

const ConflictRow: React.FC<{ item: ConflictResult; onSelect: () => void }> = ({ item, onSelect }) => {
  const conflictFields = Object.keys(item.field_conflicts);
  return (
    <TableRow className="cursor-pointer" onClick={onSelect}>
      <TableCell label="Título / DOI">
        <p className="line-clamp-2 text-sm font-semibold leading-snug text-fg">{item.title}</p>
        {item.doi && <p className="mt-0.5 font-mono text-[11px] text-primary">{item.doi}</p>}
      </TableCell>
      <TableCell label="Año" className="whitespace-nowrap text-sm text-fg-muted">
        {item.year ?? '—'}
      </TableCell>
      <TableCell label="Campos en conflicto">
        <div className="flex flex-wrap gap-1">
          {conflictFields.map((f) => (
            <Badge key={f} tone="warning" size="sm">{f}</Badge>
          ))}
        </div>
      </TableCell>
      <TableCell label="Estado">
        <EstadoBadge estado={item.estado} />
      </TableCell>
      <TableCell className="text-right">
        <Button
          variant="ghost"
          size="icon"
          aria-label="Ver conflictos"
          onClick={(e) => { e.stopPropagation(); onSelect(); }}
        >
          <span className="material-symbols-outlined text-[16px]">open_in_new</span>
        </Button>
      </TableCell>
    </TableRow>
  );
};

/* ── Page ──────────────────────────────────────────────────────────────────── */

export default function FieldConflictsPage() {
  const navigate = useNavigate();

  const [scanning, setScanning] = useState(false);
  const [scanDone, setScanDone] = useState(false);
  const [progress, setProgress] = useState({ scanned: 0, total: 0 });
  const [results, setResults] = useState<ConflictResult[]>([]);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef(false);

  const [selectedPub, setSelectedPub] = useState<ConflictResult | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [marking, setMarking] = useState(false);

  const startScan = async () => {
    abortRef.current = false;
    setScanning(true);
    setScanDone(false);
    setResults([]);
    setError(null);

    try {
      const firstPage = await api.getPublications({ page: 1, page_size: 1 });
      const total = Math.min(firstPage.total, MAX_SCAN);
      const pageSize = 20;
      const pages = Math.ceil(total / pageSize);
      setProgress({ scanned: 0, total });

      let scanned = 0;
      const found: ConflictResult[] = [];

      for (let p = 1; p <= pages; p++) {
        if (abortRef.current) break;
        const listPage = await api.getPublications({ page: p, page_size: pageSize });
        const items: Array<{ id: number }> = listPage.items;

        const CONCURRENCY = 5;
        for (let i = 0; i < items.length; i += CONCURRENCY) {
          if (abortRef.current) break;
          const batch = items.slice(i, i + CONCURRENCY);
          const details = await Promise.allSettled(batch.map((item) => api.getPublicationById(item.id)));
          details.forEach((res) => {
            if (res.status === 'fulfilled') {
              const d = res.value as PublicationDetailRead;
              if (
                d.field_conflicts &&
                typeof d.field_conflicts === 'object' &&
                Object.keys(d.field_conflicts).length > 0
              ) {
                found.push({
                  id: d.id,
                  title: d.title,
                  doi: d.doi,
                  year: d.publication_year,
                  estado: (d.estado as { nombre?: string } | null)?.nombre ?? null,
                  field_conflicts: d.field_conflicts as FieldConflictsMap,
                });
              }
              scanned++;
            }
          });
          setProgress({ scanned, total });
          setResults([...found]);
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error durante el escaneo');
    } finally {
      setScanning(false);
      setScanDone(true);
    }
  };

  const stopScan = () => {
    abortRef.current = true;
  };

  const handleMarkRevision = async (id: number) => {
    setMarking(true);
    try {
      await api.updatePublicationEstadoStr(id, 'Revisión');
      setResults((prev) => prev.map((r) => (r.id === id ? { ...r, estado: 'Revisión' } : r)));
      if (selectedPub?.id === id) {
        setSelectedPub((p) => (p ? { ...p, estado: 'Revisión' } : p));
      }
      toast.success(`Publicación ${id} marcada en Revisión`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'No se pudo actualizar');
    } finally {
      setMarking(false);
    }
  };

  const pct = progress.total > 0 ? Math.round((progress.scanned / progress.total) * 100) : 0;

  return (
    <div className="space-y-5">
      <DetailModal
        pub={selectedPub}
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onMarkRevision={handleMarkRevision}
        marking={marking}
      />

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
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-fg">Conflictos de campos</h1>
        <p className="mt-1 text-sm text-fg-muted">
          Publicaciones canónicas con valores contradictorios entre fuentes (DOI, open access)
        </p>
      </div>

      {/* Scan panel */}
      <Card className="p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <p className="mb-1 text-sm font-semibold text-fg">Análisis de conflictos</p>
            <p className="text-xs text-fg-muted">
              Escanea hasta {MAX_SCAN} publicaciones obteniendo el detalle de cada una para detectar el
              campo <code className="rounded bg-surface-muted px-1 font-mono">field_conflicts</code>. El
              proceso puede tomar 30–90 segundos.
            </p>
          </div>
          <div className="flex flex-shrink-0 items-center gap-2">
            {scanning ? (
              <Button
                variant="secondary"
                onClick={stopScan}
                leftIcon={<span className="material-symbols-outlined text-[16px]">close</span>}
              >
                Detener
              </Button>
            ) : (
              <Button
                variant="primary"
                onClick={startScan}
                leftIcon={<span className="material-symbols-outlined text-[16px]">search</span>}
              >
                Iniciar escaneo
              </Button>
            )}
          </div>
        </div>

        {/* Progress */}
        {(scanning || (scanDone && progress.total > 0)) && (
          <div className="mt-4 space-y-1.5">
            <div className="flex items-center justify-between text-xs text-fg-muted">
              <span>
                {scanning ? 'Escaneando…' : 'Completado'} {progress.scanned}/{progress.total} publicaciones
              </span>
              <span className="font-bold text-warning">{pct}%</span>
            </div>
            <Progress value={pct} tone="warning" />
            {results.length > 0 && (
              <p className="text-xs font-semibold text-warning">
                {results.length} conflicto(s) encontrado(s)
              </p>
            )}
          </div>
        )}
      </Card>

      {/* Error */}
      {error && (
        <Alert tone="danger">
          <AlertTitle>Error durante el escaneo</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Results */}
      {results.length > 0 && (
        <Card className="overflow-hidden p-0">
          <div className="flex items-center justify-between border-b border-border px-5 py-3">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[16px] text-warning">warning</span>
              <span className="text-sm font-semibold text-fg">
                {results.length} publicación(es) con conflictos
              </span>
            </div>
            <p className="text-xs text-fg-subtle">Haz clic en una fila para ver el detalle</p>
          </div>
          <div className="overflow-x-auto">
            <Table stackable>
              <TableHeader>
                <TableRow>
                  <TableHead>Título / DOI</TableHead>
                  <TableHead className="whitespace-nowrap">Año</TableHead>
                  <TableHead>Campos en conflicto</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead />
                </TableRow>
              </TableHeader>
              <TableBody>
                {results.map((item) => (
                  <ConflictRow
                    key={item.id}
                    item={item}
                    onSelect={() => { setSelectedPub(item); setModalOpen(true); }}
                  />
                ))}
              </TableBody>
            </Table>
          </div>
        </Card>
      )}

      {/* Empty after scan */}
      {scanDone && results.length === 0 && !error && (
        <Card className="py-8">
          <EmptyState
            icon={<span className="material-symbols-outlined text-[32px] text-success">task_alt</span>}
            title="No se detectaron conflictos de campos"
            description={`En las ${progress.scanned} publicaciones escaneadas.`}
          />
        </Card>
      )}

      {/* Initial state */}
      {!scanning && !scanDone && results.length === 0 && (
        <Alert tone="warning">
          <AlertTitle>Inicia el escaneo para detectar conflictos</AlertTitle>
          <AlertDescription>
            Se compararán los valores de <strong>doi</strong> e <strong>is_open_access</strong> entre
            fuentes.
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}
