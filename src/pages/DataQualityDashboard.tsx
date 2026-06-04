import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, Button, Alert, Badge, Spinner } from '@juanarenas31/metrik-ui';
import { api } from '../services/api';
import type { DQDuplicatesSummary, PublicationsPaginatedResponse } from '../types';
import {
  FiAlertTriangle,
  FiCopy,
  FiLink,
  FiChevronRight,
  FiAlertCircle,
  FiRefreshCw,
  FiShield,
  FiInfo,
} from 'react-icons/fi';

type Tone = 'warning' | 'danger' | 'primary';

const TONE_SOFT: Record<Tone, string> = {
  warning: 'bg-warning-soft',
  danger: 'bg-danger-soft',
  primary: 'bg-primary-soft',
};
const TONE_TEXT: Record<Tone, string> = {
  warning: 'text-warning',
  danger: 'text-danger',
  primary: 'text-primary',
};

// ── Sub-components ────────────────────────────────────────────────────────────

const ConfidenceBadge: React.FC<{
  label: string;
  count: number;
  tone: 'danger' | 'warning' | 'primary';
}> = ({ label, count, tone }) => (
  <div className="flex items-center justify-between py-1.5">
    <span className="text-xs text-fg-muted">{label}</span>
    <Badge tone={tone} size="sm">
      {count}
    </Badge>
  </div>
);

interface QualityCardProps {
  icon: React.ReactNode;
  title: string;
  count: number | null;
  loading: boolean;
  error: string | null;
  tone: Tone;
  href: string;
  children?: React.ReactNode;
  onRefresh?: () => void;
}

const QualityCard: React.FC<QualityCardProps> = ({
  icon,
  title,
  count,
  loading,
  error,
  tone,
  href,
  children,
  onRefresh,
}) => {
  const navigate = useNavigate();
  return (
    <Card className="flex flex-col overflow-hidden p-0">
      <div className={`${TONE_SOFT[tone]} px-5 py-4 flex items-center justify-between`}>
        <div className="flex items-center gap-3">
          <span className={TONE_TEXT[tone]}>{icon}</span>
          <span className={`text-sm font-bold ${TONE_TEXT[tone]}`}>{title}</span>
        </div>
        {onRefresh && (
          <Button
            variant="ghost"
            size="icon"
            onClick={onRefresh}
            disabled={loading}
            title="Actualizar"
            className={`h-8 w-8 ${TONE_TEXT[tone]}`}
          >
            <FiRefreshCw size={13} className={loading ? 'animate-spin' : ''} />
          </Button>
        )}
      </div>

      <div className="px-5 py-4 flex-1">
        {error ? (
          <div className="flex items-center gap-2 text-danger text-xs">
            <FiAlertCircle size={13} />
            <span className="font-mono truncate">{error}</span>
          </div>
        ) : loading ? (
          <div className="flex items-center gap-2 text-fg-muted text-sm">
            <Spinner size="sm" />
            <span>Cargando...</span>
          </div>
        ) : (
          <>
            <p className={`text-4xl font-extrabold ${TONE_TEXT[tone]} leading-none mb-1 tabular-nums`}>
              {count ?? '—'}
            </p>
            {children && (
              <div className="mt-3 border-t border-border pt-3 space-y-0.5">{children}</div>
            )}
          </>
        )}
      </div>

      <div className="px-5 pb-4">
        <Button
          variant="outline"
          fullWidth
          onClick={() => navigate(href)}
          rightIcon={<FiChevronRight size={14} />}
        >
          Administrar
        </Button>
      </div>
    </Card>
  );
};

// ── Page ──────────────────────────────────────────────────────────────────────

export default function DataQualityDashboard() {
  const [duplicates, setDuplicates] = useState<DQDuplicatesSummary | null>(null);
  const [duplicatesLoading, setDuplicatesLoading] = useState(true);
  const [duplicatesError, setDuplicatesError] = useState<string | null>(null);

  const [orphansTotal, setOrphansTotal] = useState<number | null>(null);
  const [orphansLoading, setOrphansLoading] = useState(true);
  const [orphansError, setOrphansError] = useState<string | null>(null);

  const [conflictsCount, setConflictsCount] = useState<number | null>(null);
  const [conflictsLoading, setConflictsLoading] = useState(true);
  const [conflictsError, setConflictsError] = useState<string | null>(null);

  const loadDuplicates = async () => {
    setDuplicatesLoading(true);
    setDuplicatesError(null);
    try {
      const data = await api.getDQDuplicates({ min_similarity: 0.8 });
      setDuplicates(data);
    } catch (err) {
      setDuplicatesError(err instanceof Error ? err.message : 'Error');
    } finally {
      setDuplicatesLoading(false);
    }
  };

  const loadOrphans = async () => {
    setOrphansLoading(true);
    setOrphansError(null);
    try {
      const data: PublicationsPaginatedResponse = await api.getOrphanPublications({
        page: 1,
        page_size: 1,
      });
      setOrphansTotal(data.total);
    } catch (err) {
      setOrphansError(err instanceof Error ? err.message : 'Error');
    } finally {
      setOrphansLoading(false);
    }
  };

  const loadConflicts = async () => {
    setConflictsLoading(true);
    setConflictsError(null);
    try {
      const data: PublicationsPaginatedResponse = await api.getPublications({
        page: 1,
        page_size: 200,
      });
      const withConflicts = (data.items as Array<{ field_conflicts?: unknown }>).filter(
        (item) =>
          item.field_conflicts &&
          typeof item.field_conflicts === 'object' &&
          Object.keys(item.field_conflicts).length > 0
      );
      setConflictsCount(withConflicts.length);
    } catch (err) {
      setConflictsError(err instanceof Error ? err.message : 'Error');
    } finally {
      setConflictsLoading(false);
    }
  };

  useEffect(() => {
    loadDuplicates();
    loadOrphans();
    loadConflicts();
  }, []);

  const quickLinks = [
    {
      href: '/calidad/conflictos',
      label: 'Revisar conflictos de campos',
      sub: 'Ver publicaciones con valores contradictorios entre fuentes',
      icon: <FiAlertTriangle size={15} className="text-warning" />,
    },
    {
      href: '/calidad/duplicados',
      label: 'Gestionar duplicados',
      sub: 'Fusionar o descartar pares de publicaciones duplicadas',
      icon: <FiCopy size={15} className="text-danger" />,
    },
    {
      href: '/calidad/huerfanos',
      label: 'Resolver huérfanos',
      sub: 'Enriquecer o rechazar publicaciones sin registros fuente',
      icon: <FiLink size={15} className="text-primary" />,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 bg-gradient-to-br from-primary to-primary-hover text-primary-fg">
          <FiShield size={20} />
        </div>
        <div>
          <h1 className="text-2xl font-extrabold text-fg tracking-tight">Calidad de Datos</h1>
          <p className="text-sm text-fg-muted mt-0.5">
            Revisión y resolución de problemas en publicaciones canónicas
          </p>
        </div>
      </div>

      {/* Info banner */}
      <Alert tone="info" icon={<FiInfo size={15} />}>
        Las métricas se calculan al cargar la página. Los conflictos de campos muestran un estimado
        basado en las primeras 200 publicaciones; para un análisis completo usa la vista de
        conflictos.
      </Alert>

      {/* Cards grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Conflictos de campos */}
        <QualityCard
          icon={<FiAlertTriangle size={18} />}
          title="Conflictos de campos"
          count={conflictsCount}
          loading={conflictsLoading}
          error={conflictsError}
          tone="warning"
          href="/calidad/conflictos"
          onRefresh={loadConflicts}
        >
          <p className="text-[11px] text-fg-subtle">
            Valores contradictorios entre fuentes (DOI, open access)
          </p>
          <p className="text-[11px] text-warning mt-1">Estimado de primeras 200 publicaciones</p>
        </QualityCard>

        {/* Duplicados */}
        <QualityCard
          icon={<FiCopy size={18} />}
          title="Pares duplicados pendientes"
          count={duplicates?.total_pairs ?? null}
          loading={duplicatesLoading}
          error={duplicatesError}
          tone="danger"
          href="/calidad/duplicados"
          onRefresh={loadDuplicates}
        >
          {duplicates && (
            <>
              <ConfidenceBadge
                label="Alta confianza (≥95%)"
                count={duplicates.high_confidence}
                tone="danger"
              />
              <ConfidenceBadge
                label="Media confianza (85–95%)"
                count={duplicates.medium_confidence}
                tone="warning"
              />
              <ConfidenceBadge
                label="Baja confianza (80–85%)"
                count={duplicates.low_confidence}
                tone="warning"
              />
              <ConfidenceBadge
                label="Mismo DOI, diferente ID"
                count={duplicates.same_doi_different_id}
                tone="danger"
              />
              {duplicates.translation_matches != null && (
                <ConfidenceBadge
                  label="Coincidencia por traducción"
                  count={duplicates.translation_matches}
                  tone="primary"
                />
              )}
            </>
          )}
        </QualityCard>

        {/* Huérfanos */}
        <QualityCard
          icon={<FiLink size={18} />}
          title="Canónicos huérfanos"
          count={orphansTotal}
          loading={orphansLoading}
          error={orphansError}
          tone="primary"
          href="/calidad/huerfanos"
          onRefresh={loadOrphans}
        >
          <p className="text-[11px] text-fg-subtle">
            Publicaciones canónicas sin registros fuente vinculados
          </p>
          <p className="text-[11px] text-primary mt-1">Pueden enriquecerse desde OpenAlex / Scopus</p>
        </QualityCard>
      </div>

      {/* Quick links */}
      <Card className="p-0">
        <div className="px-5 py-3 border-b border-border">
          <p className="text-xs font-bold text-fg-muted uppercase tracking-wider">
            Acciones rápidas
          </p>
        </div>
        <div className="divide-y divide-border">
          {quickLinks.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="flex items-center gap-4 px-5 py-3.5 hover:bg-surface-muted transition-colors group"
            >
              <span className="flex-shrink-0">{item.icon}</span>
              <span className="flex-1 min-w-0">
                <span className="block text-sm font-semibold text-fg-muted group-hover:text-fg transition-colors">
                  {item.label}
                </span>
                <span className="block text-xs text-fg-subtle mt-0.5">{item.sub}</span>
              </span>
              <FiChevronRight
                size={15}
                className="text-fg-subtle group-hover:text-fg-muted transition-colors flex-shrink-0"
              />
            </a>
          ))}
        </div>
      </Card>
    </div>
  );
}
