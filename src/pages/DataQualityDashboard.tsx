import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import type { DQDuplicatesSummary, PublicationsPaginatedResponse } from '../types';
import {
  FiAlertTriangle,
  FiCopy,
  FiLink,
  FiChevronRight,
  FiLoader,
  FiAlertCircle,
  FiRefreshCw,
  FiShield,
} from 'react-icons/fi';

// ── Sub-components ────────────────────────────────────────────────────────────

const ConfidenceBadge: React.FC<{ label: string; count: number; color: string }> = ({
  label, count, color,
}) => (
  <div className="flex items-center justify-between py-1.5">
    <span className="text-xs text-slate-500">{label}</span>
    <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${color}`}>{count}</span>
  </div>
);

interface QualityCardProps {
  icon: React.ReactNode;
  title: string;
  count: number | null;
  loading: boolean;
  error: string | null;
  accentBg: string;
  accentText: string;
  accentBorder: string;
  href: string;
  children?: React.ReactNode;
  onRefresh?: () => void;
}

const QualityCard: React.FC<QualityCardProps> = ({
  icon, title, count, loading, error, accentBg, accentText, accentBorder,
  href, children, onRefresh,
}) => {
  const navigate = useNavigate();
  return (
    <div className={`bg-white rounded-2xl border ${accentBorder} shadow-sm flex flex-col overflow-hidden`}>
      <div className={`${accentBg} px-5 py-4 flex items-center justify-between`}>
        <div className="flex items-center gap-3">
          <div className={`${accentText} opacity-80`}>{icon}</div>
          <span className={`text-sm font-bold ${accentText}`}>{title}</span>
        </div>
        {onRefresh && (
          <button
            onClick={onRefresh}
            disabled={loading}
            className={`p-1.5 rounded-lg hover:bg-black/10 transition-colors ${accentText} disabled:opacity-40`}
            title="Actualizar"
          >
            <FiRefreshCw size={13} className={loading ? 'animate-spin' : ''} />
          </button>
        )}
      </div>

      <div className="px-5 py-4 flex-1">
        {error ? (
          <div className="flex items-center gap-2 text-red-500 text-xs">
            <FiAlertCircle size={13} />
            <span className="font-mono truncate">{error}</span>
          </div>
        ) : loading ? (
          <div className="flex items-center gap-2 text-slate-400 text-sm">
            <FiLoader size={16} className="animate-spin" />
            <span>Cargando...</span>
          </div>
        ) : (
          <>
            <p className={`text-4xl font-extrabold ${accentText} leading-none mb-1`}>
              {count ?? '—'}
            </p>
            {children && (
              <div className="mt-3 border-t border-slate-100 pt-3 space-y-0.5">
                {children}
              </div>
            )}
          </>
        )}
      </div>

      <div className="px-5 pb-4">
        <button
          onClick={() => navigate(href)}
          className={`w-full flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold border ${accentBorder} ${accentText} hover:${accentBg} transition-colors`}
          style={{ background: 'transparent' }}
        >
          Administrar
          <FiChevronRight size={14} />
        </button>
      </div>
    </div>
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

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex items-center gap-3">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ background: 'linear-gradient(135deg, #0F766E 0%, #115E59 100%)' }}
        >
          <FiShield size={20} color="#fff" />
        </div>
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Calidad de Datos
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Revisión y resolución de problemas en publicaciones canónicas
          </p>
        </div>
      </div>

      {/* Info banner */}
      <div className="bg-teal-50 border border-teal-200 rounded-xl px-4 py-3 flex items-start gap-3">
        <FiAlertTriangle size={15} className="text-teal-600 flex-shrink-0 mt-0.5" />
        <p className="text-sm text-teal-700">
          Las métricas se calculan al cargar la página. Los conflictos de campos muestran un estimado
          basado en las primeras 200 publicaciones; para un análisis completo usa la vista de
          conflictos.
        </p>
      </div>

      {/* Cards grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">

        {/* Conflictos de campos */}
        <QualityCard
          icon={<FiAlertTriangle size={18} />}
          title="Conflictos de campos"
          count={conflictsCount}
          loading={conflictsLoading}
          error={conflictsError}
          accentBg="bg-amber-50"
          accentText="text-amber-700"
          accentBorder="border-amber-200"
          href="/calidad/conflictos"
          onRefresh={loadConflicts}
        >
          <p className="text-[11px] text-slate-400">
            Valores contradictorios entre fuentes (DOI, open access)
          </p>
          <p className="text-[11px] text-amber-600 mt-1">
            Estimado de primeras 200 publicaciones
          </p>
        </QualityCard>

        {/* Duplicados */}
        <QualityCard
          icon={<FiCopy size={18} />}
          title="Pares duplicados pendientes"
          count={duplicates?.total_pairs ?? null}
          loading={duplicatesLoading}
          error={duplicatesError}
          accentBg="bg-red-50"
          accentText="text-red-700"
          accentBorder="border-red-200"
          href="/calidad/duplicados"
          onRefresh={loadDuplicates}
        >
          {duplicates && (
            <>
              <ConfidenceBadge
                label="Alta confianza (≥95%)"
                count={duplicates.high_confidence}
                color="bg-red-100 text-red-700"
              />
              <ConfidenceBadge
                label="Media confianza (85–95%)"
                count={duplicates.medium_confidence}
                color="bg-amber-100 text-amber-700"
              />
              <ConfidenceBadge
                label="Baja confianza (80–85%)"
                count={duplicates.low_confidence}
                color="bg-yellow-100 text-yellow-700"
              />
              <ConfidenceBadge
                label="Mismo DOI, diferente ID"
                count={duplicates.same_doi_different_id}
                color="bg-rose-100 text-rose-700"
              />
              {duplicates.translation_matches != null && (
                <ConfidenceBadge
                  label="Coincidencia por traducción"
                  count={duplicates.translation_matches}
                  color="bg-blue-100 text-blue-700"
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
          accentBg="bg-violet-50"
          accentText="text-violet-700"
          accentBorder="border-violet-200"
          href="/calidad/huerfanos"
          onRefresh={loadOrphans}
        >
          <p className="text-[11px] text-slate-400">
            Publicaciones canónicas sin registros fuente vinculados
          </p>
          <p className="text-[11px] text-violet-600 mt-1">
            Pueden enriquecerse desde OpenAlex / Scopus
          </p>
        </QualityCard>
      </div>

      {/* Quick links */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm">
        <div className="px-5 py-3 border-b border-slate-100">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            Acciones rápidas
          </p>
        </div>
        <div className="divide-y divide-slate-100">
          {[
            {
              href: '/calidad/conflictos',
              label: 'Revisar conflictos de campos',
              sub: 'Ver publicaciones con valores contradictorios entre fuentes',
              icon: <FiAlertTriangle size={15} className="text-amber-500" />,
            },
            {
              href: '/calidad/duplicados',
              label: 'Gestionar duplicados',
              sub: 'Fusionar o descartar pares de publicaciones duplicadas',
              icon: <FiCopy size={15} className="text-red-500" />,
            },
            {
              href: '/calidad/huerfanos',
              label: 'Resolver huérfanos',
              sub: 'Enriquecer o rechazar publicaciones sin registros fuente',
              icon: <FiLink size={15} className="text-violet-500" />,
            },
          ].map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="flex items-center gap-4 px-5 py-3.5 hover:bg-slate-50 transition-colors group"
            >
              <div className="flex-shrink-0">{item.icon}</div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-slate-700 group-hover:text-slate-900 transition-colors">
                  {item.label}
                </p>
                <p className="text-xs text-slate-400 mt-0.5">{item.sub}</p>
              </div>
              <FiChevronRight size={15} className="text-slate-300 group-hover:text-slate-500 transition-colors flex-shrink-0" />
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
