/**
 * Tipos del módulo Historial de Convocatorias de Minciencias.
 * Reflejan el contrato del backend ETL/GrupLAC.
 */

export interface Convocatoria {
  id: number;
  numero: number;
  anio: number;
  nombre: string;
}

export interface HistorialRow {
  grupo_id: number;
  cod_minciencias: string | null;
  nro_gruplac: string;
  grupo: string;
  convocatoria_id: number;
  numero: number;
  anio: number;
  convocatoria: string;
  categoria: string;
}

export interface TrayectoriaPunto {
  convocatoria_id: number;
  numero: number;
  anio: number;
  convocatoria: string;
  categoria: string;
}

export interface UploadFallido {
  fila: number;
  codigo: string;
  grupo?: string;
  motivo: string;
}

export interface UploadResult {
  archivo: string;
  filas_totales: number;
  filas_procesadas: number;
  filas_omitidas: number;
  convocatorias_creadas: number;
  fallidos: UploadFallido[];
  convocatorias: Convocatoria[];
}

/** Fila del endpoint /gruplac/convocatorias/{id}/resultados. */
export interface ResultadoConvocatoriaRow {
  grupo_id: number;
  cod_minciencias: string | null;
  nro_gruplac: string;
  grupo: string;
  categoria: string;
  lider?: string | null;
  ciudad?: string | null;
}
