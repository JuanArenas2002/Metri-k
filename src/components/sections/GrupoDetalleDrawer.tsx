import React, { useEffect, useState } from 'react';
import { Badge, Skeleton } from '@juanarenas31/metrik-ui';
import Drawer from '../ui/Drawer';
import BreakdownCard from './BreakdownCard';
import { api } from '../../services/api';
import type { GrupoProduccionGruplac } from '../../types/authors';

interface Props {
  /** Código del grupo: `nro` de GrupLAC o código COL…, el endpoint acepta ambos. */
  cod: string | null;
  nombre?: string | null;
  onClose: () => void;
}

function Dato({ label, valor }: { label: string; valor: React.ReactNode }) {
  return (
    <div>
      <p className="text-2xs uppercase font-medium tracking-uppercase text-fg-muted mb-0.5">
        {label}
      </p>
      <p className="text-sm text-fg tabular-nums">{valor}</p>
    </div>
  );
}

/**
 * Ficha lateral de un grupo: datos básicos, categorías obtenidas en
 * convocatoria y proyección del sistema.
 *
 * Se abre desde cualquier sitio que liste grupos, así que se pide su
 * producción aquí y no en el padre: el listado no tiene por qué cargar el
 * detalle de todos los grupos que muestra por si acaso.
 */
const GrupoDetalleDrawer: React.FC<Props> = ({ cod, nombre, onClose }) => {
  const [datos, setDatos] = useState<GrupoProduccionGruplac | undefined>();
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!cod) return;
    let vivo = true;
    setCargando(true);
    setError(false);
    setDatos(undefined);
    api
      .getGrupoProduccionGruplac(cod)
      .then((d) => vivo && setDatos(d))
      .catch(() => vivo && setError(true))
      .finally(() => vivo && setCargando(false));
    return () => {
      vivo = false;
    };
  }, [cod]);

  const oficiales = datos?.categorias ?? [];
  const proyectadas = datos?.categorias_proyectadas ?? [];

  return (
    <Drawer
      isOpen={cod != null}
      onClose={onClose}
      title={datos?.nme_grupo_gr || nombre || 'Grupo de investigación'}
      subtitle={cod ?? undefined}
      icon="diversity_3"
      width="min(560px, 100vw)"
    >
      {cargando ? (
        <div className="space-y-3">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </div>
      ) : error ? (
        <p className="text-sm text-fg-muted py-8 text-center">
          No se pudo cargar la producción de este grupo.
        </p>
      ) : (
        datos && (
          <div className="space-y-5">
            {/* Datos básicos */}
            <div className="card p-4 grid grid-cols-2 gap-4">
              <Dato label="Productos en GrupLAC" valor={datos.total_productos.toLocaleString()} />
              <Dato
                label="Avalados"
                valor={
                  <span className="inline-flex items-center gap-1.5">
                    {datos.avalados.toLocaleString()}
                    <Badge tone="success" size="sm">
                      {Math.round((datos.avalados / Math.max(datos.total_productos, 1)) * 100)}%
                    </Badge>
                  </span>
                }
              />
              <Dato label="En nuestra base" valor={datos.cruzados_en_bd.toLocaleString()} />
              <Dato
                label="Periodo"
                valor={
                  datos.anio_min && datos.anio_max
                    ? `${datos.anio_min} – ${datos.anio_max}`
                    : '—'
                }
              />
            </div>

            <BreakdownCard
              title="Categorías Minciencias"
              subtitle="Categoría obtenida por el grupo en convocatoria"
              meta={
                oficiales.length
                  ? `${oficiales.reduce((n, c) => n + c.n_pubs, 0)} publicaciones`
                  : undefined
              }
              items={oficiales.map((c) => ({ label: c.categoria, value: c.n_pubs }))}
              emptyText="Ninguna publicación de este grupo aparece en el CSV de Minciencias."
              maxItems={10}
            />

            <BreakdownCard
              title="Categorías proyectadas"
              subtitle="Estimación del sistema — no avalada por Minciencias"
              meta={
                proyectadas.length
                  ? `${proyectadas.reduce((n, c) => n + c.n_pubs, 0)} publicaciones`
                  : undefined
              }
              items={proyectadas.map((c) => ({
                label: c.categoria,
                value: c.n_pubs,
                hint: c.clase,
              }))}
              emptyText="Sin proyecciones calculadas para este grupo."
              maxItems={12}
            />

            <BreakdownCard
              title="Producción por tipología"
              subtitle="Tipo de producto declarado en GrupLAC"
              items={datos.tipos.map((t) => ({
                label: t.tipo,
                value: t.n_productos,
                hint: t.avalados === t.n_productos ? 'todos avalados' : `${t.avalados} avalados`,
              }))}
              emptyText="Sin producción extraída de GrupLAC."
              maxItems={8}
            />
          </div>
        )
      )}
    </Drawer>
  );
};

export default GrupoDetalleDrawer;
