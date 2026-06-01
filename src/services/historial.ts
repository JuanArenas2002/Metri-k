import { grupalcAxiosInstance } from './api';
import type {
  Convocatoria,
  HistorialRow,
  ResultadoConvocatoriaRow,
  TrayectoriaPunto,
  UploadResult,
} from '../types/historial';

/**
 * Cliente del módulo Historial de Convocatorias (backend scrap_mincien :8001).
 */
export const historial = {
  /** Sube un archivo .xlsx | .csv | .tsv al ETL de historial. */
  async upload(file: File): Promise<UploadResult> {
    const form = new FormData();
    form.append('file', file);
    const res = await grupalcAxiosInstance.post<UploadResult>('/etl/historial/upload', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data;
  },

  /** Catálogo de convocatorias registradas. */
  async getConvocatorias(): Promise<Convocatoria[]> {
    const res = await grupalcAxiosInstance.get<Convocatoria[]>('/gruplac/convocatorias');
    return res.data;
  },

  /** Cruzado grupo × convocatoria completo. */
  async getHistorial(): Promise<HistorialRow[]> {
    const res = await grupalcAxiosInstance.get<HistorialRow[]>('/gruplac/historial');
    return res.data;
  },

  /** Trayectoria de un grupo por nro_gruplac, ordenada por (año, número). */
  async getTrayectoriaByNroGruplac(nro: string): Promise<TrayectoriaPunto[]> {
    const res = await grupalcAxiosInstance.get<TrayectoriaPunto[]>(
      `/gruplac/grupos/${encodeURIComponent(nro)}/historial`,
    );
    return res.data;
  },

  /** Trayectoria de un grupo por cod_minciencias. */
  async getTrayectoriaByCod(cod: string): Promise<TrayectoriaPunto[]> {
    const res = await grupalcAxiosInstance.get<TrayectoriaPunto[]>(
      `/gruplac/grupos/cod/${encodeURIComponent(cod)}/historial`,
    );
    return res.data;
  },

  /** Resultados de una convocatoria específica (grupos + categoría obtenida). */
  async getResultadosConvocatoria(id: number): Promise<ResultadoConvocatoriaRow[]> {
    const res = await grupalcAxiosInstance.get<ResultadoConvocatoriaRow[]>(
      `/gruplac/convocatorias/${id}/resultados`,
    );
    return res.data;
  },
};
