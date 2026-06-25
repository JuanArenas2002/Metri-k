import { Link } from 'react-router-dom';
import {
  Card,
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@juanarenas31/metrik-ui';

const PROCEDIMIENTOS = [
  {
    href: '/procedimientos/revistas',
    icon: 'menu_book',
    gradient: 'bg-gradient-to-br from-primary to-primary-hover',
    title: 'Revistas',
    description: 'Acceso a gestion de procesos de extracción, transformación y carga (ETL) para datos de revistas científicas.',
  },
  {
    href: '/procedimientos/autores',
    icon: 'person_search',
    gradient: 'bg-gradient-to-br from-success to-success-hover',
    title: 'Autores',
    description: 'Acceso a gestion y unificacion de datos de autores, incluyendo identidad, vinculacion, colaboracion y cobertura de IDs.',
  },
];

export default function ProceduresPage() {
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
            <BreadcrumbPage>Opciones</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 bg-gradient-to-br from-primary to-primary-hover text-primary-fg shadow-md">
          <span className="material-symbols-outlined text-[18px]">settings_suggest</span>
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-fg">Gestion de Procedimientos</h1>
          <p className="text-sm mt-0.5 text-fg-muted">
            Procesos de extracción, transformación y carga (ETL)
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {PROCEDIMIENTOS.map((item) => (
          <Link key={item.href} to={item.href} className="group block">
            <Card className="p-5 h-full flex flex-col gap-4 transition-all duration-base hover:shadow-md hover:-translate-y-0.5 cursor-pointer">
              <div className="flex items-center gap-3">
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${item.gradient} shadow-sm`}>
                  <span className="material-symbols-outlined text-[17px] text-white">{item.icon}</span>
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-fg truncate">{item.title}</p>
                </div>
              </div>
              <p className="text-sm text-fg-muted leading-relaxed flex-1">{item.description}</p>
              <div className="flex items-center justify-end pt-1 border-t border-border">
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
