import { Link } from 'react-router-dom';
import {
  Card,
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@juanarenas31/metrik-ui';

const TOOLS = [
  {
    href: '/procedimientos/autores/identidad',
    icon: 'fingerprint',
    gradient: 'bg-gradient-to-br from-primary to-primary-hover',
    title: 'Identidad',
    tagline: 'Ficha consolidada',
    description:
      'Resuelve la persona detrás de un autor: perfil principal, perfiles vinculados, IDs externos agregados y producción consolidada del grupo.',
  },
  {
    href: '/procedimientos/autores/vinculacion',
    icon: 'link',
    gradient: 'bg-gradient-to-br from-teal-600 to-teal-800',
    title: 'Vinculación',
    tagline: 'Unir perfiles',
    description:
      'Detecta duplicados y candidatos similares, elige un perfil principal y vincula los secundarios. Operación reversible, no destructiva.',
  },
  {
    href: '/procedimientos/autores/colaboracion',
    icon: 'hub',
    gradient: 'bg-gradient-to-br from-coral-400 to-coral-600',
    title: 'Colaboración',
    tagline: 'Red de coautores',
    description:
      'Coautores consolidados por persona y publicaciones compartidas entre varios investigadores, con coincidencia total o parcial.',
  },
  {
    href: '/procedimientos/autores/cobertura',
    icon: 'shield_person',
    gradient: 'bg-gradient-to-br from-slate-600 to-slate-800',
    title: 'Cobertura de IDs',
    tagline: 'Auditoría',
    description:
      'Distribución de identificadores externos (ORCID, Scopus, WoS, CvLAC…). Por persona por defecto; conmuta a conteo crudo por fila.',
  },
];

export default function AutoresIndexPage() {
  return (
    <div className="space-y-6">
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <Link
              to="/procedimientos"
              className="text-sm text-fg-muted hover:text-fg transition-colors duration-fast"
            >
              Procedimientos
            </Link>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Autores</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 bg-gradient-to-br from-primary to-primary-hover text-primary-fg shadow-md">
          <span className="material-symbols-outlined text-[18px]">badge</span>
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-fg">Identidad Unificada de Autores</h1>
          <p className="text-sm mt-0.5 text-fg-muted">
            Una persona puede tener varios perfiles (Scopus, OpenAlex, WoS, CvLAC, Google Scholar).
            Aquí se consolidan en una sola identidad.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {TOOLS.map((item) => (
          <Link key={item.href} to={item.href} className="group block">
            <Card className="p-5 h-full flex flex-col gap-4 transition-all duration-base hover:shadow-md hover:-translate-y-0.5 cursor-pointer">
              <div className="flex items-center gap-3">
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${item.gradient} shadow-sm`}>
                  <span className="material-symbols-outlined text-[17px] text-white">{item.icon}</span>
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-fg truncate">{item.title}</p>
                  <p className="text-[11px] text-fg-subtle truncate">{item.tagline}</p>
                </div>
              </div>
              <p className="text-[13px] text-fg-muted leading-relaxed flex-1">{item.description}</p>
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
