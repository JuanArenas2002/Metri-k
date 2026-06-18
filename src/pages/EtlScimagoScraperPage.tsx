import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Card,
  Button,
  Badge,
  Textarea,
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbPage,
  BreadcrumbSeparator,
  toast,
} from '@juanarenas31/metrik-ui';
import { etlRevistasService } from '../services/etlRevistasService';

const COLUMNS = [
  { name: 'issn', desc: 'ISSN consultado' },
  { name: 'title', desc: 'Título de la revista en SCImago' },
  { name: 'sjr', desc: 'SCImago Journal Rank' },
  { name: 'sjr_best_quartile', desc: 'Mejor cuartil obtenido (Q1–Q4)' },
  { name: 'h_index', desc: 'Índice H acumulado' },
  { name: 'country', desc: 'País de la editorial' },
  { name: 'categories', desc: 'Categorías con cuartil asignado' },
];

function isValidIssn(raw: string): boolean {
  const digits = raw.replace(/[-\s]/g, '');
  return /^\d{7}[\dX]$/i.test(digits);
}

export default function EtlScimagoScraperPage() {
  const [isRunning, setIsRunning] = useState(false);
  const [issnText, setIssnText] = useState('');
  const [colsExpanded, setColsExpanded] = useState(false);

  async function handleExecute() {
    const issns = issnText.split(/[\n,;]+/).flatMap((s) => {
      const t = s.trim();
      return t ? [t] : [];
    });

    if (issns.length === 0) {
      toast.error('Ingresa al menos un ISSN.');
      return;
    }

    const invalid = issns.filter((s) => !isValidIssn(s));
    if (invalid.length > 0) {
      toast.error(`ISSNs inválidos (deben tener 8 dígitos): ${invalid.join(', ')}`);
      return;
    }

    setIsRunning(true);
    const tid = toast.loading(`Consultando SCImago para ${issns.length} ISSN(s)...`);
    try {
      const res = await etlRevistasService.scimagoScraper(issns);
      toast.dismiss(tid);

      const guardadas = (res.guardadas as number) ?? 0;
      const errores = (res.errores as number) ?? 0;
      const noEncontradas = (res.no_encontradas as number) ?? 0;
      const issnsNoEncontrados = (res.issns_no_encontrados as string[]) ?? [];

      const labelNoEncontradas = issnsNoEncontrados.length > 0
        ? `no encontrado${issnsNoEncontrados.length !== 1 ? 's' : ''} en SCImago: ${issnsNoEncontrados.join(', ')}`
        : noEncontradas > 0 ? `${noEncontradas} no encontrada${noEncontradas !== 1 ? 's' : ''} en SCImago` : '';

      const partes = [
        guardadas > 0 ? `${guardadas} guardada${guardadas !== 1 ? 's' : ''}` : '',
        labelNoEncontradas,
        errores > 0 ? `${errores} con error` : '',
      ].filter(Boolean).join(' · ');

      if (errores > 0 && guardadas === 0) {
        toast.error(`Scraping fallido — ${partes}`, { duration: 10000 });
      } else if (noEncontradas > 0 || errores > 0) {
        toast.warning(`Scraping parcial — ${partes}`, { duration: 10000 });
      } else {
        toast.success(`Scraping completado — ${partes}`, { duration: 8000 });
      }
    } catch (err) {
      toast.dismiss(tid);
      toast.error(err instanceof Error ? err.message : 'Error desconocido', { duration: 10000 });
    } finally {
      setIsRunning(false);
    }
  }

  const issnCount = issnText.split(/[\n,;]+/).flatMap((s) => {
    const t = s.trim();
    return t ? [t] : [];
  }).length;

  return (
    <div className="space-y-6">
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
            <BreadcrumbPage>SCImago Scraper</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <div className="flex items-start gap-4">
        <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 shadow-md bg-gradient-to-br from-teal-500 to-teal-700">
          <span className="material-symbols-outlined text-[20px] text-white">travel_explore</span>
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-2xl font-bold tracking-tight text-fg">SCImago Scraper</h1>
            <Badge tone="info" size="sm">scimagojr.com</Badge>
            <Badge tone="info" size="sm">Scraping por ISSN</Badge>
          </div>
          <p className="text-sm mt-1.5 text-fg-muted max-w-2xl">
            Consulta directamente scimagojr.com para uno o varios ISSNs específicos. Útil para actualizar revistas puntuales sin re-importar el CSV completo.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="p-5 space-y-4">
          <h2 className="text-sm font-semibold text-fg flex items-center gap-2">
            <span className="material-symbols-outlined text-[16px] text-primary">tag</span>
            ISSNs a consultar
            {issnCount > 0 && (
              <Badge tone="primary" size="sm">{issnCount}</Badge>
            )}
          </h2>
          <Textarea
            className="h-44 font-mono resize-none"
            placeholder={'2095-8099\n1234-5678\n0028-0836'}
            value={issnText}
            onChange={(e) => setIssnText(e.target.value)}
            spellCheck={false}
          />
          <p className="text-xs text-fg-muted">Un ISSN por línea, o separados por coma o punto y coma.</p>
        </Card>

        <Card className="p-5 space-y-4">
          <h2 className="text-sm font-semibold text-fg flex items-center gap-2">
            <span className="material-symbols-outlined text-[16px] text-primary">checklist</span>
            Pasos para ejecutar
          </h2>
          <ol className="space-y-2.5">
            {[
              'Ingresar los ISSNs en el área de la izquierda (uno por línea o separados por coma).',
              'El formato puede ser con o sin guión: 2095-8099 o 20958099.',
              'Hacer clic en "Ejecutar scraping". El resultado aparece como notificación al terminar.',
            ].map((step, i) => (
              <li key={i} className="flex gap-3 items-start text-sm">
                <span className="flex-shrink-0 w-5 h-5 rounded-full bg-primary-soft text-primary text-[11px] font-semibold flex items-center justify-center mt-0.5">
                  {i + 1}
                </span>
                <span className="text-fg-muted leading-relaxed">{step}</span>
              </li>
            ))}
          </ol>
        </Card>
      </div>

      <Card className="p-5">
        <button type="button"
          className="w-full flex items-center justify-between text-sm font-semibold text-fg cursor-pointer"
          onClick={() => setColsExpanded((v) => !v)}
        >
          <span className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[16px] text-primary">table_chart</span>
            Columnas procesadas
            <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-[11px] font-medium bg-surface-muted text-fg-muted border border-border">
              {COLUMNS.length}
            </span>
          </span>
          <span className={`material-symbols-outlined text-[18px] text-fg-subtle transition-transform duration-base ${colsExpanded ? 'rotate-180' : ''}`}>
            expand_more
          </span>
        </button>
        {colsExpanded && (
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            {COLUMNS.map((col) => (
              <div key={col.name} className="flex gap-2.5 items-start p-2.5 rounded-lg bg-surface-muted">
                <code className="text-[11px] font-mono text-primary font-medium flex-shrink-0 mt-0.5 leading-tight whitespace-nowrap">{col.name}</code>
                <span className="text-[11px] text-fg-muted leading-tight">{col.desc}</span>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Card className="p-5 space-y-4">
        <h2 className="text-sm font-semibold text-fg flex items-center gap-2">
          <span className="material-symbols-outlined text-[16px] text-primary">play_circle</span>
          Ejecutar scraping
        </h2>
        <p className="text-xs text-fg-muted leading-relaxed">
          Consulta scimagojr.com por cada ISSN y actualiza los indicadores. El resultado aparece como notificación con el detalle de encontradas, no encontradas y errores.
        </p>
        <Button
          variant="primary"
          onClick={handleExecute}
          disabled={isRunning || issnCount === 0}
          leftIcon={
            isRunning
              ? <span className="material-symbols-outlined text-[14px] animate-spin-soft">progress_activity</span>
              : <span className="material-symbols-outlined text-[14px]">travel_explore</span>
          }
        >
          {isRunning ? 'Consultando...' : 'Ejecutar scraping'}
        </Button>
      </Card>
    </div>
  );
}
