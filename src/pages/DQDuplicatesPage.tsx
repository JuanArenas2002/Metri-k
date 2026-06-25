import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Button,
  Badge,
  Card,
  Alert,
  AlertTitle,
  AlertDescription,
  EmptyState,
  Spinner,
  Progress,
  Slider,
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
  toast,
} from '@juanarenas31/metrik-ui';
import { api } from '../services/api';
import { Can } from '../auth/AuthProvider';
import { useCachedSearch } from '../hooks/useCachedSearch';
import type { DQDuplicatesSummary, DQDuplicatePair, AutoMergeResult } from '../types';

/* ── Helpers ──────────────────────────────────────────────────────────────── */

type Tone = 'danger' | 'warning' | 'neutral';
type BarTone = 'danger' | 'warning' | 'primary';

function simTones(score: number): { badge: Tone; bar: BarTone } {
  if (score >= 0.95) return { badge: 'danger', bar: 'danger' };
  if (score >= 0.85) return { badge: 'warning', bar: 'warning' };
  return { badge: 'neutral', bar: 'primary' };
}

const YEARS = Array.from({ length: new Date().getFullYear() - 1989 }, (_, i) => new Date().getFullYear() - i);

/** Lee la similitud desde la URL, acotada al rango válido del backend [0.5, 1]. */
const clampSim = (v: number): number => (Number.isFinite(v) ? Math.min(1, Math.max(0.5, v)) : 0.8);

/** Lee un año desde la URL; '' si está ausente o es inválido. */
const parseYear = (raw: string | null): number | '' => {
  if (!raw) return '';
  const n = parseInt(raw, 10);
  return Number.isFinite(n) ? n : '';
};

/* ── Sub-components ───────────────────────────────────────────────────────── */

const StatCard: React.FC<{ value: number; label: string; sub?: string; valueClass?: string }> = ({
  value, label, sub, valueClass,
}) => (
  <Card className="px-4 py-3">
    <p className={`text-2xl font-bold tabular-nums ${valueClass ?? 'text-fg'}`}>{value}</p>
    <p className="mt-0.5 text-xs font-medium text-fg-muted">{label}</p>
    {sub && <p className="mt-0.5 text-[10px] text-fg-subtle">{sub}</p>}
  </Card>
);

const SimilarityBar: React.FC<{ score: number }> = ({ score }) => {
  const pct = Math.round(score * 100);
  const { bar } = simTones(score);
  return (
    <div className="flex items-center gap-2">
      <Progress value={pct} tone={bar} className="flex-1" />
      <span className="w-9 text-right text-xs font-bold text-fg-muted">{pct}%</span>
    </div>
  );
};

const PubColumn: React.FC<{
  idx: number;
  pub: { id: number; title?: string; doi?: string | null; year?: number | null; authors?: string[] | null };
  translated?: string | null;
}> = ({ idx, pub, translated }) => (
  <div className="px-4 py-3">
    <div className="mb-1 flex items-start justify-between gap-2">
      <span className="text-[10px] font-bold uppercase tracking-wider text-fg-subtle">
        Pub #{idx + 1} — ID {pub.id}
      </span>
      <Button variant="ghost" size="icon" asChild aria-label="Ver detalle" onClick={(e) => e.stopPropagation()}>
        <a href={`/productos/${pub.id}`} target="_blank" rel="noopener noreferrer">
          <span className="material-symbols-outlined text-[14px]">open_in_new</span>
        </a>
      </Button>
    </div>
    <p className="line-clamp-3 text-sm font-semibold leading-snug text-fg">{pub.title}</p>
    {translated && <p className="mt-1 line-clamp-2 text-xs italic text-primary">↳ {translated}</p>}
    <div className="mt-2 flex flex-wrap items-center gap-3">
      {pub.year && <span className="text-xs text-fg-muted">{pub.year}</span>}
      {pub.doi && (
        <a
          href={`https://doi.org/${pub.doi}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-0.5 font-mono text-[11px] text-primary hover:underline"
        >
          {pub.doi}
          <span className="material-symbols-outlined text-[11px]">open_in_new</span>
        </a>
      )}
    </div>
    {pub.authors && pub.authors.length > 0 && (
      <p className="mt-1 line-clamp-1 text-xs text-fg-subtle">
        {pub.authors.slice(0, 3).join(', ')}
        {pub.authors.length > 3 && ` +${pub.authors.length - 3}`}
      </p>
    )}
  </div>
);

/* ── Merge Modal ──────────────────────────────────────────────────────────── */

const MergeModal: React.FC<{
  pair: DQDuplicatePair | null;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (keepId: number, removeId: number) => Promise<void>;
  merging: boolean;
}> = ({ pair, isOpen, onClose, onConfirm, merging }) => {
  const [keepId, setKeepId] = useState<number | null>(null);

  const selectedKeep = keepId ?? pair?.canonical_id_1 ?? 0;
  const selectedRemove = pair
    ? selectedKeep === pair.canonical_id_1 ? pair.canonical_id_2 : pair.canonical_id_1
    : 0;

  const pubs = pair
    ? [
        { id: pair.canonical_id_1, title: pair.title_1, doi: pair.doi_1, year: pair.year_1, authors: pair.authors_1 },
        { id: pair.canonical_id_2, title: pair.title_2, doi: pair.doi_2, year: pair.year_2, authors: pair.authors_2 },
      ]
    : [];

  return (
    <Dialog open={isOpen} onOpenChange={(o) => { if (!o && !merging) onClose(); }}>
      <DialogContent className="max-w-3xl">
        {pair && (
          <>
            <DialogHeader>
              <DialogTitle>Fusionar publicaciones</DialogTitle>
              <DialogDescription>
                Similitud: {Math.round(pair.similarity_score * 100)}% · Método: {pair.match_method}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              <p className="text-sm text-fg-muted">
                Elige cuál publicación canónica <strong className="text-fg">conservar</strong>. La otra será
                eliminada y sus source records, autores y campos vacíos se transfieren al canónico conservado.
              </p>

              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {pubs.map((pub) => {
                  const isKeep = selectedKeep === pub.id;
                  return (
                    <button type="button"
                      key={pub.id}
                      onClick={() => setKeepId(pub.id)}
                      className={`rounded-xl border-2 p-4 text-left transition-all ${
                        isKeep ? 'border-primary bg-primary-soft/50' : 'border-border bg-surface hover:border-border-strong'
                      }`}
                    >
                      <div className="mb-2 flex items-center justify-between">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-fg-subtle">ID {pub.id}</span>
                        <Badge tone={isKeep ? 'success' : 'neutral'} size="sm">
                          {isKeep ? 'Conservar' : 'Eliminar'}
                        </Badge>
                      </div>
                      <p className="mb-2 text-sm font-semibold leading-snug text-fg">{pub.title}</p>
                      <div className="flex flex-wrap gap-2 text-xs text-fg-muted">
                        {pub.year && <span>{pub.year}</span>}
                        {pub.doi && <span className="break-all font-mono text-primary">{pub.doi}</span>}
                      </div>
                      {pub.authors && pub.authors.length > 0 && (
                        <p className="mt-1 line-clamp-1 text-xs text-fg-subtle">
                          {pub.authors.slice(0, 3).join(', ')}
                          {pub.authors.length > 3 && ` +${pub.authors.length - 3} más`}
                        </p>
                      )}
                    </button>
                  );
                })}
              </div>

              {pair.match_method === 'translated_title' && pair.translated_title_1 && (
                <Alert tone="info">
                  <AlertTitle>Títulos traducidos detectados</AlertTitle>
                  <AlertDescription>
                    {pair.translated_title_1}
                    {pair.translated_title_2 && <><br />{pair.translated_title_2}</>}
                  </AlertDescription>
                </Alert>
              )}

              <p className="text-xs text-fg-muted">
                <strong className="text-success">ID {selectedKeep}</strong> absorbe a{' '}
                <strong className="text-danger">ID {selectedRemove}</strong>
              </p>
            </div>

            <DialogFooter>
              <Button variant="ghost" onClick={onClose} disabled={merging}>Cancelar</Button>
              <Button
                variant="danger"
                onClick={() => onConfirm(selectedKeep, selectedRemove)}
                loading={merging}
                disabled={merging}
                leftIcon={<span className="material-symbols-outlined text-[16px]">merge</span>}
              >
                Confirmar fusión
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
};

/* ── Auto-merge Modal ─────────────────────────────────────────────────────── */

const AutoMergeModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  threshold: number;
  onThresholdChange: (v: number) => void;
  onDryRun: () => void;
  onConfirm: () => void;
  dryRunResult: AutoMergeResult | null;
  loading: boolean;
}> = ({ isOpen, onClose, threshold, onThresholdChange, onDryRun, onConfirm, dryRunResult, loading }) => (
  <Dialog open={isOpen} onOpenChange={(o) => { if (!o && !loading) onClose(); }}>
    <DialogContent className="max-w-lg">
      <DialogHeader>
        <DialogTitle>Auto-fusión de duplicados</DialogTitle>
        <DialogDescription>Fusiona automáticamente los pares por encima del umbral.</DialogDescription>
      </DialogHeader>

      <div className="space-y-4">
        <Alert tone="warning">
          <AlertDescription>
            La auto-fusión es irreversible. Ejecuta primero la "Simulación" para ver qué pares serían
            afectados.
          </AlertDescription>
        </Alert>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-fg-subtle">
              Umbral de similitud mínima
            </span>
            <span className="text-sm font-bold text-primary">{Math.round(threshold * 100)}%</span>
          </div>
          <Slider
            min={80}
            max={100}
            step={5}
            value={[Math.round(threshold * 100)]}
            onValueChange={(v) => onThresholdChange((v[0] ?? 90) / 100)}
          />
          <div className="mt-0.5 flex justify-between text-[9px] text-fg-subtle">
            <span>80%</span>
            <span>90% (recomendado)</span>
            <span>100%</span>
          </div>
        </div>

        {dryRunResult && (
          <Card className="p-4">
            <p className="mb-1 text-xs font-medium text-fg-muted">Resultado de simulación:</p>
            <p className="text-2xl font-bold tabular-nums text-fg">
              {dryRunResult.would_merge ?? dryRunResult.merged_count ?? '—'}
            </p>
            <p className="mt-0.5 text-xs text-fg-muted">
              pares se fusionarían con umbral ≥ {Math.round(threshold * 100)}%
            </p>
          </Card>
        )}
      </div>

      <DialogFooter>
        <Button variant="ghost" onClick={onClose} disabled={loading} className="mr-auto">Cancelar</Button>
        <Button
          variant="outline"
          onClick={onDryRun}
          loading={loading}
          disabled={loading}
          leftIcon={<span className="material-symbols-outlined text-[16px]">search</span>}
        >
          Simulación
        </Button>
        <Button
          variant="danger"
          onClick={onConfirm}
          disabled={loading || !dryRunResult}
          title={!dryRunResult ? 'Ejecuta primero la simulación' : undefined}
          leftIcon={<span className="material-symbols-outlined text-[16px]">bolt</span>}
        >
          Fusionar ahora
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
);

/* ── Pair Card ────────────────────────────────────────────────────────────── */

const PairCard: React.FC<{ pair: DQDuplicatePair; onMergeClick: () => void }> = ({
  pair, onMergeClick,
}) => {
  const { badge } = simTones(pair.similarity_score);
  return (
    <Card className="overflow-hidden p-0">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3">
        <div className="flex items-center gap-2">
          <Badge tone={badge} size="sm">{Math.round(pair.similarity_score * 100)}% similitud</Badge>
          <Badge tone="neutral" size="sm">{pair.match_method}</Badge>
          {pair.same_doi && <Badge tone="danger" size="sm">Mismo DOI</Badge>}
        </div>
        <div className="w-32">
          <SimilarityBar score={pair.similarity_score} />
        </div>
      </div>

      {/* Publications side by side */}
      <div className="grid grid-cols-1 divide-y divide-border md:grid-cols-2 md:divide-x md:divide-y-0">
        <PubColumn
          idx={0}
          pub={{ id: pair.canonical_id_1, title: pair.title_1, doi: pair.doi_1, year: pair.year_1, authors: pair.authors_1 }}
          translated={pair.match_method === 'translated_title' ? pair.translated_title_1 : null}
        />
        <PubColumn
          idx={1}
          pub={{ id: pair.canonical_id_2, title: pair.title_2, doi: pair.doi_2, year: pair.year_2, authors: pair.authors_2 }}
          translated={pair.match_method === 'translated_title' ? pair.translated_title_2 : null}
        />
      </div>

      {/* Actions */}
      <div className="flex flex-wrap items-center gap-2 border-t border-border bg-surface-muted/40 px-4 py-3">
        <Can permission="publications:merge">
          <Button
            variant="danger"
            size="sm"
            onClick={onMergeClick}
            leftIcon={<span className="material-symbols-outlined text-[14px]">merge</span>}
          >
            Fusionar
          </Button>
        </Can>
      </div>
    </Card>
  );
};

/* ── Page ─────────────────────────────────────────────────────────────────── */

type Tab = 'all' | 'high' | 'medium' | 'low';
const TABS: Tab[] = ['all', 'high', 'medium', 'low'];

const pairKey = (p: DQDuplicatePair) =>
  `${Math.min(p.canonical_id_1, p.canonical_id_2)}-${Math.max(p.canonical_id_1, p.canonical_id_2)}`;

export default function DQDuplicatesPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  /* ── Filtros y tab activo viven en la URL: link compartible, reproducible,
   *    sobrevive recarga (F5) y back/forward del navegador. ───────────────── */
  const minSimilarity = clampSim(parseFloat(searchParams.get('sim') ?? '0.8'));
  const pubType = searchParams.get('type') ?? '';
  const yearFrom = parseYear(searchParams.get('from'));
  const yearTo = parseYear(searchParams.get('to'));
  const activeTab: Tab = TABS.includes(searchParams.get('tab') as Tab)
    ? (searchParams.get('tab') as Tab)
    : 'all';

  const patchParams = (updates: Record<string, string | null>) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        for (const [k, v] of Object.entries(updates)) {
          if (v === null || v === '') next.delete(k);
          else next.set(k, v);
        }
        return next;
      },
      { replace: true },
    );
  };

  const setMinSimilarity = (v: number) => patchParams({ sim: String(v) });
  const setPubType = (v: string) => patchParams({ type: v || null });
  const setYearFrom = (v: number | '') => patchParams({ from: v === '' ? null : String(v) });
  const setYearTo = (v: number | '') => patchParams({ to: v === '' ? null : String(v) });
  const setActiveTab = (tab: Tab) => patchParams({ tab: tab === 'all' ? null : tab });

  /* ── Resultados cacheados en sessionStorage, indexados por filtros. ─────── */
  const { data: result, loading, error, run, patch, invalidate } =
    useCachedSearch<DQDuplicatesSummary>({ namespace: 'dq:dup', version: 1 });

  // Clave de caché = filtros que afectan al backend (el tab filtra en cliente).
  const cacheKey = `${minSimilarity}|${pubType}|${yearFrom}|${yearTo}`;

  const fetchDuplicates = () =>
    api.getDQDuplicates({
      min_similarity: minSimilarity,
      publication_type: pubType || undefined,
      year_from: yearFrom !== '' ? yearFrom : undefined,
      year_to: yearTo !== '' ? yearTo : undefined,
    }) as Promise<DQDuplicatesSummary>;

  // Al montar: hidrata desde caché si la clave actual existe; no dispara la búsqueda cara.
  const didHydrate = useRef(false);
  useEffect(() => {
    if (didHydrate.current) return;
    didHydrate.current = true;
    run(cacheKey, fetchDuplicates, { cacheOnly: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Catálogo de tipos de publicación (mismo endpoint que usa el filtro de /productos).
  const [pubTypes, setPubTypes] = useState<string[]>([]);
  useEffect(() => {
    api.getPublicationTypes().then(setPubTypes).catch(() => setPubTypes([]));
  }, []);

  // Merge
  const [mergePair, setMergePair] = useState<DQDuplicatePair | null>(null);
  const [mergeOpen, setMergeOpen] = useState(false);
  const [merging, setMerging] = useState(false);

  // Auto-merge
  const [autoOpen, setAutoOpen] = useState(false);
  const [autoThreshold, setAutoThreshold] = useState(0.9);
  const [autoLoading, setAutoLoading] = useState(false);
  const [dryRunResult, setDryRunResult] = useState<AutoMergeResult | null>(null);

  const handleSearch = () => {
    setActiveTab('all');
    run(cacheKey, fetchDuplicates, { force: true }); // el botón siempre refresca
  };

  const handleMerge = async (keepId: number, removeId: number) => {
    setMerging(true);
    try {
      await api.mergePublicationsV2(keepId, removeId);
      toast.success(`Publicación ${removeId} fusionada en ${keepId}`);
      if (mergePair) {
        const key = pairKey(mergePair);
        // Quita el par fusionado del resultado Y reescribe el caché (consistencia).
        patch(cacheKey, (prev) =>
          prev
            ? {
                ...prev,
                total_pairs: Math.max(0, prev.total_pairs - 1),
                pairs: prev.pairs.filter((p) => pairKey(p) !== key),
              }
            : null,
        );
      }
      setMergeOpen(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'No se pudo fusionar');
    } finally {
      setMerging(false);
    }
  };

  const handleDryRun = async () => {
    setAutoLoading(true);
    setDryRunResult(null);
    try {
      const data = await api.autoMergeDuplicates({ min_similarity: autoThreshold, dry_run: true });
      setDryRunResult(data);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Error en simulación');
    } finally {
      setAutoLoading(false);
    }
  };

  const handleAutoMerge = async () => {
    setAutoLoading(true);
    try {
      const data = await api.autoMergeDuplicates({ min_similarity: autoThreshold, dry_run: false });
      const count = data.merged_count ?? 0;
      toast.success(`Auto-fusión completada: ${count} par(es) fusionados`);
      setAutoOpen(false);
      setDryRunResult(null);
      // La auto-fusión pudo afectar pares fuera del filtro actual → invalida todo el namespace.
      invalidate();
      run(cacheKey, fetchDuplicates, { force: true });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Error en auto-fusión');
    } finally {
      setAutoLoading(false);
    }
  };

  const filteredPairs = result?.pairs.filter((p) => {
    if (activeTab === 'high') return p.similarity_score >= 0.95;
    if (activeTab === 'medium') return p.similarity_score >= 0.85 && p.similarity_score < 0.95;
    if (activeTab === 'low') return p.similarity_score < 0.85;
    return true;
  }) ?? [];

  const tabs: Array<{ id: Tab; label: string; count: number }> = result
    ? [
        { id: 'all', label: 'Todos', count: result.total_pairs },
        { id: 'high', label: 'Alta (≥95%)', count: result.high_confidence },
        { id: 'medium', label: 'Media (85–95%)', count: result.medium_confidence },
        { id: 'low', label: 'Baja (80–85%)', count: result.low_confidence },
      ]
    : [];

  return (
    <div className="space-y-5">
      <MergeModal
        pair={mergePair}
        isOpen={mergeOpen}
        onClose={() => setMergeOpen(false)}
        onConfirm={handleMerge}
        merging={merging}
      />
      <AutoMergeModal
        isOpen={autoOpen}
        onClose={() => { setAutoOpen(false); setDryRunResult(null); }}
        threshold={autoThreshold}
        onThresholdChange={setAutoThreshold}
        onDryRun={handleDryRun}
        onConfirm={handleAutoMerge}
        dryRunResult={dryRunResult}
        loading={autoLoading}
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
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-fg">Duplicados</h1>
          <p className="mt-1 text-sm text-fg-muted">
            Detección y resolución de publicaciones canónicas duplicadas
          </p>
        </div>
        {result && result.total_pairs > 0 && (
          <Can permission="publications:merge">
            <Button
              variant="secondary"
              onClick={() => setAutoOpen(true)}
              leftIcon={<span className="material-symbols-outlined text-[16px]">bolt</span>}
            >
              Auto-fusión
            </Button>
          </Can>
        )}
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="mb-3 flex items-center gap-2">
          <span className="material-symbols-outlined text-[16px] text-fg-subtle">tune</span>
          <span className="text-xs font-medium uppercase tracking-wider text-fg-subtle">
            Parámetros de detección
          </span>
        </div>
        <div className="grid grid-cols-2 items-end gap-4 md:grid-cols-4">
          {/* Similarity slider */}
          <div className="col-span-2">
            <div className="mb-1.5 flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-fg-subtle">Similitud mínima</span>
              <span className="text-sm font-bold text-primary">{Math.round(minSimilarity * 100)}%</span>
            </div>
            <Slider
              min={50}
              max={100}
              step={5}
              value={[Math.round(minSimilarity * 100)]}
              onValueChange={(v) => setMinSimilarity((v[0] ?? 80) / 100)}
            />
            <div className="mt-0.5 flex justify-between text-[9px] text-fg-subtle">
              <span>50%</span>
              <span>80% (rec.)</span>
              <span>100%</span>
            </div>
          </div>

          {/* Tipo */}
          <div>
            <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-fg-subtle">Tipo</span>
            <Select
              value={pubType === '' ? 'all' : pubType}
              onValueChange={(v) => setPubType(v === 'all' ? '' : v)}
            >
              <SelectTrigger><SelectValue placeholder="Todos" /></SelectTrigger>
              <SelectContent className="max-h-72">
                <SelectItem value="all">Todos</SelectItem>
                {pubTypes.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>

          {/* Año desde */}
          <div>
            <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-fg-subtle">Año desde</span>
            <Select
              value={yearFrom === '' ? 'all' : String(yearFrom)}
              onValueChange={(v) => setYearFrom(v === 'all' ? '' : parseInt(v))}
            >
              <SelectTrigger><SelectValue placeholder="Todos" /></SelectTrigger>
              <SelectContent className="max-h-72">
                <SelectItem value="all">Todos</SelectItem>
                {YEARS.map((y) => <SelectItem key={y} value={String(y)}>{y}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Año hasta */}
        <div className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-4">
          <div className="md:col-start-4">
            <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-fg-subtle">Año hasta</span>
            <Select
              value={yearTo === '' ? 'all' : String(yearTo)}
              onValueChange={(v) => setYearTo(v === 'all' ? '' : parseInt(v))}
            >
              <SelectTrigger><SelectValue placeholder="Todos" /></SelectTrigger>
              <SelectContent className="max-h-72">
                <SelectItem value="all">Todos</SelectItem>
                {YEARS.map((y) => <SelectItem key={y} value={String(y)}>{y}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="mt-4 flex justify-end border-t border-border pt-3">
          <Button
            variant="primary"
            onClick={handleSearch}
            loading={loading}
            disabled={loading}
            leftIcon={<span className="material-symbols-outlined text-[16px]">search</span>}
          >
            {loading ? 'Buscando…' : 'Buscar duplicados'}
          </Button>
        </div>
      </Card>

      {/* Error */}
      {error && (
        <Alert tone="danger">
          <AlertTitle>Error al buscar duplicados</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Results */}
      {result && (
        <>
          {/* Summary stats */}
          <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
            <StatCard value={result.total_pairs} label="Pares detectados" />
            <StatCard value={result.high_confidence} label="Alta confianza" sub="≥95%" valueClass="text-danger" />
            <StatCard value={result.medium_confidence} label="Media confianza" sub="85–95%" valueClass="text-warning" />
            <StatCard value={result.low_confidence} label="Baja confianza" sub="80–85%" valueClass="text-warning" />
            <StatCard value={result.same_doi_different_id} label="Mismo DOI" sub="ID diferente" valueClass="text-danger" />
          </div>

          {result.total_pairs === 0 ? (
            <Card className="py-8">
              <EmptyState
                icon={<span className="material-symbols-outlined text-[32px] text-success">task_alt</span>}
                title="No se detectaron duplicados"
                description="Prueba reduciendo el umbral de similitud."
              />
            </Card>
          ) : (
            <>
              {/* Tabs */}
              <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as Tab)}>
                <TabsList variant="pill">
                  {tabs.map(({ id, label, count }) => (
                    <TabsTrigger key={id} value={id} className="gap-1.5">
                      {label}
                      <Badge tone={activeTab === id ? 'primary' : 'neutral'} size="sm">{count}</Badge>
                    </TabsTrigger>
                  ))}
                </TabsList>
              </Tabs>

              {/* Pairs */}
              <div className="space-y-4">
                {filteredPairs.length === 0 ? (
                  <Card className="py-8">
                    <EmptyState
                      icon={<span className="material-symbols-outlined text-[28px] text-fg-subtle">remove</span>}
                      title="Sin pares en esta categoría"
                    />
                  </Card>
                ) : (
                  filteredPairs.map((pair) => (
                    <PairCard
                      key={pairKey(pair)}
                      pair={pair}
                      onMergeClick={() => { setMergePair(pair); setMergeOpen(true); }}
                    />
                  ))
                )}
              </div>
            </>
          )}
        </>
      )}

      {/* Loading */}
      {loading && !result && (
        <Card className="flex flex-col items-center justify-center gap-3 py-16">
          <Spinner size="lg" />
          <p className="text-sm text-fg-muted">Buscando duplicados…</p>
        </Card>
      )}

      {/* Initial hint */}
      {!result && !loading && !error && (
        <Alert tone="info">
          <AlertDescription>
            Configura los parámetros y presiona "Buscar duplicados" para detectar pares de publicaciones
            canónicas posiblemente idénticas.
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}
