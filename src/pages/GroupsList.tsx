import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Card,
  Button,
  Alert,
  Skeleton,
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@juanarenas31/metrik-ui';
import { api } from '../services/api';
import GroupsTable, { type GrupoItem } from '../components/sections/GroupsTable';

const GroupsList: React.FC = () => {
  const [grupos, setGrupos] = useState<GrupoItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .getGrupalcGrupos()
      .then((data: GrupoItem[]) => setGrupos(Array.isArray(data) ? data : []))
      .catch(() => setError('No se pudo cargar la lista de grupos'))
      .finally(() => setIsLoading(false));
  }, []);

  const downloadCSV = () => {
    const headers = ['Categoría', 'Nombre', 'Código', 'Líder', 'Ciudad', 'Interinstitucional'];
    const csvRows = grupos.map((g) => [
      g.clasificacion ?? '',
      g.nombre,
      g.cod_minciencias ?? g.nro_gruplac,
      g.lider ?? '',
      g.ciudad ?? '',
      g.interinstitucional ? 'Sí' : 'No',
    ]);
    const csv = [headers, ...csvRows]
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'grupos_investigacion.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      {/* Breadcrumb */}
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link to="/grupos">Panorama</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Listado</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      {/* Page header */}
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-fg">Grupos de Investigación</h2>
          <p className="text-sm mt-0.5 text-fg-muted">
            {isLoading
              ? 'Cargando…'
              : `${grupos.length} grupo${grupos.length !== 1 ? 's' : ''}`}
          </p>
        </div>
        <Button
          variant="secondary"
          onClick={downloadCSV}
          disabled={isLoading || grupos.length === 0}
          leftIcon={<span className="material-symbols-outlined text-[16px]">download</span>}
        >
          <span className="hidden sm:inline">Exportar CSV</span>
        </Button>
      </div>

      {/* Error */}
      {error && <Alert tone="danger">{error}</Alert>}

      {/* Data table / loading */}
      {isLoading ? (
        <Card className="p-0 overflow-hidden">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="flex items-center gap-4 px-5 py-3.5 border-b border-border last:border-b-0">
              <Skeleton className="w-8 h-5 flex-shrink-0" />
              <div className="flex-1 space-y-1.5">
                <Skeleton className="h-3.5 w-1/2" />
                <Skeleton className="h-3 w-1/3" />
              </div>
              <Skeleton className="hidden sm:block w-36 h-3" />
              <Skeleton className="hidden md:block w-24 h-3" />
              <Skeleton className="w-4 h-4 flex-shrink-0" />
            </div>
          ))}
        </Card>
      ) : (
        <GroupsTable grupos={grupos} pageSize={15} />
      )}
    </div>
  );
};

export default GroupsList;
