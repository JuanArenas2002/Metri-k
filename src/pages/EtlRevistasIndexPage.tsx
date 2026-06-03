import { Link } from 'react-router-dom';
import {
  Card,
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@juanarenas31/metrik-ui';

const ETL_ITEMS = [
  {
    href: '/procedimientos/revistas/scopus',
    icon: 'table_chart',
    gradient: 'bg-gradient-to-br from-primary to-primary-hover',
    title: 'Scopus',
    source: 'Elsevier',
    format: 'Excel (.xlsx)',
    description: 'Listado completo de fuentes Scopus con clasificación ASJC, cobertura y metadatos editoriales.',
  },
  {
    href: '/procedimientos/revistas/scimago',
    icon: 'analytics',
    gradient: 'bg-gradient-to-br from-teal-700 to-teal-900',
    title: 'SCImago',
    source: 'SCImago Journal Rankings',
    format: 'CSV (;)',
    description: 'Indicadores SJR, cuartiles por categoría y métricas de impacto histórico.',
  },
  {
    href: '/procedimientos/revistas/latindex',
    icon: 'menu_book',
    gradient: 'bg-gradient-to-br from-accent to-accent-hover',
    title: 'Latindex',
    source: 'Latindex',
    format: 'Excel (.xlsx)',
    description: 'Catálogo de revistas latinoamericanas con criterios de calidad, indizaciones y acceso abierto.',
  },
  {
    href: '/procedimientos/revistas/doaj',
    icon: 'lock_open',
    gradient: 'bg-gradient-to-br from-coral-300 to-coral-500',
    title: 'DOAJ',
    source: 'Directory of Open Access Journals',
    format: 'CSV (UTF-8)',
    description: 'Directorio de revistas de acceso abierto con licencias, APC y proceso de revisión por pares.',
  },
  {
    href: '/procedimientos/revistas/openalex',
    icon: 'hub',
    gradient: 'bg-gradient-to-br from-teal-800 to-teal-950',
    title: 'OpenAlex',
    source: 'OpenAlex API',
    format: 'API REST',
    description: 'Extracción del catálogo de fuentes tipo "journal" desde la API pública de OpenAlex vía cursor.',
  },
  {
    href: '/procedimientos/revistas/issn-portal',
    icon: 'numbers',
    gradient: 'bg-gradient-to-br from-coral-600 to-coral-800',
    title: 'Portal ISSN',
    source: 'portal.issn.org',
    format: 'Scraping por ISSN',
    description: 'Consulta el Portal Internacional del ISSN para obtener metadatos oficiales de cada revista registrada.',
  },
  {
    href: '/procedimientos/revistas/scimago-scraper',
    icon: 'travel_explore',
    gradient: 'bg-gradient-to-br from-teal-500 to-teal-700',
    title: 'SCImago Scraper',
    source: 'scimagojr.com',
    format: 'Scraping por ISSN',
    description: 'Consulta SCImago directamente para ISSNs específicos. Actualiza indicadores sin re-importar el CSV completo.',
  },
];

export default function EtlRevistasIndexPage() {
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
            <BreadcrumbPage>Revistas</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 bg-gradient-to-br from-primary to-primary-hover text-primary-fg shadow-md">
          <span className="material-symbols-outlined text-[18px]">menu_book</span>
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-fg">ETLs de Revistas</h1>
          <p className="text-sm mt-0.5 text-fg-muted">
            Procesos de carga e integración de fuentes bibliométricas
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {ETL_ITEMS.map((item) => (
          <Link key={item.href} to={item.href} className="group block">
            <Card className="p-5 h-full flex flex-col gap-4 transition-all duration-base hover:shadow-md hover:-translate-y-0.5 cursor-pointer">
              <div className="flex items-center gap-3">
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${item.gradient} shadow-sm`}>
                  <span className="material-symbols-outlined text-[17px] text-white">{item.icon}</span>
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-fg truncate">{item.title}</p>
                  <p className="text-[11px] text-fg-subtle truncate">{item.source}</p>
                </div>
              </div>
              <p className="text-[13px] text-fg-muted leading-relaxed flex-1">{item.description}</p>
              <div className="flex items-center justify-between pt-1 border-t border-border">
                <span className="text-[11px] font-mono text-fg-subtle">{item.format}</span>
                <span className="material-symbols-outlined text-[16px] text-fg-subtle group-hover:text-primary transition-colors duration-fast">
                  arrow_forward
                </span>
              </div>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
