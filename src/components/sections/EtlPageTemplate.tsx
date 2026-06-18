import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Card,
  Button,
  Badge,
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbPage,
  BreadcrumbSeparator,
  toast,
} from '@juanarenas31/metrik-ui';
import { BASE_URL } from '../../services/etlRevistasService';
import type { EtlResponse } from '../../services/etlRevistasService';

export interface EtlColumn {
  name: string;
  desc: string;
}

export interface EtlPageTemplateProps {
  title: string;
  icon: string;
  iconGradient: string;
  description: string;
  source: string;
  format: string;
  /** Mostrar zona de carga de archivo (ETLs de Excel/CSV) */
  fileUpload?: boolean;
  /** Tipos aceptados para el input, ej. ".xlsx" o ".csv" */
  acceptedFileTypes?: string;
  /** Info de la fuente API (solo cuando fileUpload=false) */
  fileInfo?: string;
  fileNote?: string;
  yearsRange?: string;
  /** URL de descarga del archivo fuente oficial */
  downloadUrl?: string;
  /** Etiqueta del link de descarga */
  downloadLabel?: string;
  columns: EtlColumn[];
  steps: string[];
  executeFn: (file?: File) => Promise<EtlResponse>;
}

export default function EtlPageTemplate({
  title,
  icon,
  iconGradient,
  description,
  source,
  format,
  fileUpload = false,
  acceptedFileTypes,
  fileInfo,
  fileNote,
  yearsRange,
  downloadUrl,
  downloadLabel = 'Descargar desde fuente oficial',
  columns,
  steps,
  executeFn,
}: EtlPageTemplateProps) {
  const [isRunning, setIsRunning] = useState(false);
  const [colsExpanded, setColsExpanded] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const bgToastId = useRef<string | number | null>(null);
  const esRef = useRef<EventSource | null>(null);

  useEffect(() => {
    return () => { esRef.current?.close(); };
  }, []);

  function listenForCompletion() {
    esRef.current?.close();
    const es = new EventSource(`${BASE_URL}/etl/logs`);
    esRef.current = es;
    es.onmessage = (e) => {
      if (e.data === '__ping__') return;
      if (e.data.includes('ETL_DONE')) {
        if (bgToastId.current !== null) toast.dismiss(bgToastId.current);
        const statsMatch = e.data.match(/guardadas=(\d+)\s+errores=(\d+)/);
        let successMsg = 'ETL completado correctamente.';
        if (statsMatch) {
          const guardadas = parseInt(statsMatch[1]);
          const errores = parseInt(statsMatch[2]);
          const parts = [
            guardadas > 0 ? `${guardadas} guardada${guardadas !== 1 ? 's' : ''}` : '',
            errores > 0 ? `${errores} con error` : '',
          ].filter(Boolean).join(' · ');
          if (parts) successMsg = `ETL completado — ${parts}`;
        }
        toast.success(successMsg, { duration: 8000 });
        bgToastId.current = null;
        es.close();
        esRef.current = null;
      } else if (e.data.includes('ETL_ERROR')) {
        if (bgToastId.current !== null) toast.dismiss(bgToastId.current);
        const msg = e.data.split('ETL_ERROR: ')[1] ?? 'Error en el servidor';
        toast.error(msg, { duration: 10000 });
        bgToastId.current = null;
        es.close();
        esRef.current = null;
      }
    };
  }

  async function handleExecute() {
    if (bgToastId.current !== null) { toast.dismiss(bgToastId.current); bgToastId.current = null; }
    setIsRunning(true);
    const tid = toast.loading('Ejecutando ETL...');
    try {
      const res = await executeFn(selectedFile ?? undefined);
      toast.dismiss(tid);
      const isBackground = typeof res.mensaje === 'string' && res.mensaje.includes('segundo plano');
      if (isBackground) {
        bgToastId.current = toast.info('ETL en ejecución en segundo plano. Puede tardar varios minutos.', { duration: Infinity });
        listenForCompletion();
      } else {
        const guardadas = res.guardadas as number | undefined;
        const errores = res.errores as number | undefined;
        const noEncontradas = res.no_encontradas as number | undefined;
        const parts = [
          guardadas != null && guardadas > 0 ? `${guardadas} guardada${guardadas !== 1 ? 's' : ''}` : '',
          noEncontradas != null && noEncontradas > 0 ? `${noEncontradas} no encontrada${noEncontradas !== 1 ? 's' : ''}` : '',
          errores != null && errores > 0 ? `${errores} con error` : '',
        ].filter(Boolean).join(' · ');
        if (errores != null && errores > 0 && !guardadas) {
          toast.error(`ETL fallido — ${parts}`, { duration: 10000 });
        } else if ((noEncontradas != null && noEncontradas > 0) || (errores != null && errores > 0)) {
          toast.warning(`ETL parcial — ${parts}`, { duration: 10000 });
        } else {
          toast.success(parts ? `ETL completado — ${parts}` : 'ETL completado correctamente.', { duration: 8000 });
        }
      }
    } catch (err) {
      toast.dismiss(tid);
      toast.error(err instanceof Error ? err.message : 'Error desconocido', { duration: 10000 });
    } finally {
      setIsRunning(false);
    }
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) setSelectedFile(file);
  }

  const canExecute = !isRunning && (!fileUpload || selectedFile !== null);

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <Link to="/procedimientos" className="text-sm text-fg-muted hover:text-fg transition-colors duration-fast">
              Procedimientos
            </Link>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <Link to="/procedimientos/revistas" className="text-sm text-fg-muted hover:text-fg transition-colors duration-fast">
              Revistas
            </Link>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>{title}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      {/* Header */}
      <div className="flex items-start gap-4">
        <div className={`w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 shadow-md ${iconGradient}`}>
          <span className="material-symbols-outlined text-[20px] text-white">{icon}</span>
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-2xl font-bold tracking-tight text-fg">{title}</h1>
            <Badge tone="info" size="sm">{source}</Badge>
            <Badge tone="info" size="sm">{format}</Badge>
            {yearsRange && <Badge tone="info" size="sm">{yearsRange}</Badge>}
          </div>
          <p className="text-sm mt-1.5 text-fg-muted max-w-2xl">{description}</p>
        </div>
      </div>

      {/* Zona de carga + Pasos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

        {/* Izquierda: drop zone o info de API */}
        {fileUpload ? (
          <Card className="p-5 space-y-4">
            <h2 className="text-sm font-semibold text-fg flex items-center gap-2">
              <span className="material-symbols-outlined text-[16px] text-primary">upload_file</span>
              Archivo a procesar
            </h2>

            {downloadUrl && (
              <a
                href={downloadUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:text-primary-hover transition-colors duration-fast"
                onClick={(e) => e.stopPropagation()}
              >
                <span className="material-symbols-outlined text-[14px]">download</span>
                {downloadLabel}
                <span className="material-symbols-outlined text-[12px]">open_in_new</span>
              </a>
            )}

          <div
              className={[
                'border-2 border-dashed rounded-xl p-7 text-center transition-colors cursor-pointer select-none',
                dragOver
                  ? 'border-primary bg-primary-soft'
                  : selectedFile
                  ? 'border-success bg-success/5'
                  : 'border-border hover:border-border-strong',
              ].join(' ')}
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept={acceptedFileTypes}
                aria-label="Seleccionar archivo"
                className="sr-only"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) setSelectedFile(file);
                  e.target.value = '';
                }}
              />

              {selectedFile ? (
                <div className="flex flex-col items-center gap-2">
                  <span className="material-symbols-outlined text-[36px] text-success">check_circle</span>
                  <p className="text-sm font-medium text-fg">{selectedFile.name}</p>
                  <p className="text-xs text-fg-muted">
                    {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                  <button type="button"
                    className="text-xs text-primary underline mt-1 cursor-pointer"
                    onClick={(e) => { e.stopPropagation(); setSelectedFile(null); }}
                  >
                    Cambiar archivo
                  </button>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2">
                  <span className="material-symbols-outlined text-[36px] text-fg-subtle">upload_file</span>
                  <p className="text-sm text-fg-muted">
                    Arrastra el archivo aquí o{' '}
                    <span className="text-primary font-medium">haz clic para seleccionar</span>
                  </p>
                  {acceptedFileTypes && (
                    <p className="text-xs text-fg-subtle mt-0.5">{acceptedFileTypes.replace(/\./g, '').toUpperCase()}</p>
                  )}
                </div>
              )}
            </div>
          </Card>
        ) : (
          <Card className="p-5 space-y-4">
            <h2 className="text-sm font-semibold text-fg flex items-center gap-2">
              <span className="material-symbols-outlined text-[16px] text-primary">api</span>
              Fuente de datos
            </h2>
            {fileInfo && (
              <div className="space-y-2.5">
                <div className="flex gap-3 items-start">
                  <span className="text-xs text-fg-muted w-14 flex-shrink-0 pt-1">Endpoint</span>
                  <code className="text-xs bg-surface-muted border border-border rounded-md px-2.5 py-1.5 font-mono text-fg flex-1 break-all leading-relaxed">
                    {fileInfo}
                  </code>
                </div>
                <div className="flex gap-3 items-center">
                  <span className="text-xs text-fg-muted w-14 flex-shrink-0">Formato</span>
                  <span className="text-xs text-fg font-medium">{format}</span>
                </div>
              </div>
            )}
            {fileNote && (
              <p className="text-xs text-fg-muted border-t border-border pt-3 leading-relaxed">{fileNote}</p>
            )}
          </Card>
        )}

        {/* Derecha: pasos */}
        <Card className="p-5 space-y-4">
          <h2 className="text-sm font-semibold text-fg flex items-center gap-2">
            <span className="material-symbols-outlined text-[16px] text-primary">checklist</span>
            Pasos para ejecutar
          </h2>
          <ol className="space-y-2.5">
            {steps.map((step, i) => (
              <li key={step} className="flex gap-3 items-start text-sm">
                <span className="flex-shrink-0 w-5 h-5 rounded-full bg-primary-soft text-primary text-[11px] font-semibold flex items-center justify-center mt-0.5">
                  {i + 1}
                </span>
                <span className="text-fg-muted leading-relaxed">{step}</span>
              </li>
            ))}
          </ol>
        </Card>
      </div>

      {/* Columnas */}
      {columns.length > 0 && (
        <Card className="p-5">
          <button type="button"
            className="w-full flex items-center justify-between text-sm font-semibold text-fg cursor-pointer"
            onClick={() => setColsExpanded((v) => !v)}
          >
            <span className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[16px] text-primary">table_chart</span>
              Columnas procesadas
              <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-[11px] font-medium bg-surface-muted text-fg-muted border border-border">
                {columns.length}
              </span>
            </span>
            <span className={`material-symbols-outlined text-[18px] text-fg-subtle transition-transform duration-base ${colsExpanded ? 'rotate-180' : ''}`}>
              expand_more
            </span>
          </button>

          {colsExpanded && (
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {columns.map((col) => (
                <div key={col.name} className="flex gap-2.5 items-start p-2.5 rounded-lg bg-surface-muted">
                  <code className="text-[11px] font-mono text-primary font-medium flex-shrink-0 mt-0.5 leading-tight whitespace-nowrap">
                    {col.name}
                  </code>
                  <span className="text-[11px] text-fg-muted leading-tight">{col.desc}</span>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      {/* Ejecutar */}
      <Card className="p-5 space-y-4">
        <h2 className="text-sm font-semibold text-fg flex items-center gap-2">
          <span className="material-symbols-outlined text-[16px] text-primary">play_circle</span>
          Ejecutar ETL
        </h2>

        <Button
          variant="primary"
          onClick={handleExecute}
          disabled={!canExecute}
          leftIcon={
            isRunning ? (
              <span className="material-symbols-outlined text-[14px] animate-spin-soft">progress_activity</span>
            ) : (
              <span className="material-symbols-outlined text-[14px]">play_arrow</span>
            )
          }
        >
          {isRunning ? 'Ejecutando...' : 'Ejecutar ETL'}
        </Button>
      </Card>
    </div>
  );
}
