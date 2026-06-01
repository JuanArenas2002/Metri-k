import React, { useState } from 'react';
import { Button } from '@juanarenas31/metrik-ui';
import { downloadChartAsPng } from '../../utils/chartDownload';

interface Props {
  /** Ref al contenedor cuyo primer <svg> se exporta como PNG. */
  targetRef: React.RefObject<HTMLElement | null>;
  /** Nombre del archivo PNG (sin extensión). */
  filename: string;
  className?: string;
}

/**
 * Botón estándar de descarga PNG para cualquier chart del proyecto.
 * Convención: ir en la esquina superior derecha del Card que contiene
 * el chart, reemplazando el icono decorativo si lo había.
 */
const ChartDownloadButton: React.FC<Props> = ({ targetRef, filename, className }) => {
  const [busy, setBusy] = useState(false);

  const handle = async () => {
    if (!targetRef.current || busy) return;
    setBusy(true);
    try {
      await downloadChartAsPng(targetRef.current, filename);
    } catch {
      // silencioso; el usuario puede reintentar
    } finally {
      setBusy(false);
    }
  };

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={handle}
      disabled={busy}
      loading={busy}
      title="Descargar como PNG"
      aria-label="Descargar gráfico como PNG"
      className={className}
    >
      <span className="material-symbols-outlined text-[18px]">download</span>
    </Button>
  );
};

export default ChartDownloadButton;
