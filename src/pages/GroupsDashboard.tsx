import React from 'react';
import GroupHeaderSection from '../components/sections/GroupHeaderSection';
import MetricsSection from '../components/sections/MetricsSection';
import BarChart from '../components/sections/BarChart';
import LineChart from '../components/sections/LineChart';
import ODSSection from '../components/sections/ODSSection';
import { useDashboardData } from '../hooks/useDashboardData';
import { ODS_ITEMS } from '../constants';

/**
 * GroupsDashboard Page
 * Main dashboard view displaying research group information, metrics, and visualizations
 * Fully componentized and ready to integrate with API
 */
const GroupsDashboard: React.FC = () => {
  const {
    group,
    researchers,
    kpiMetrics,
    secondaryMetrics,
    productionData,
    trajectoryData,
    odsData,
    isLoading,
  } = useDashboardData();

  return (
    <>
      {/* Group Header and Researchers Section */}
      <GroupHeaderSection
        group={group}
        researchers={researchers}
        isLoading={isLoading}
      />

      {/* KPI Metrics Section */}
      <MetricsSection
        kpiMetrics={kpiMetrics}
        secondaryMetrics={secondaryMetrics}
        isLoading={isLoading}
      />

      {/* Charts Section - 2 columns on desktop */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <BarChart
          title="Producción por Tipología"
          subtitle="Producción científica"
          data={productionData}
          isLoading={isLoading}
        />
        <LineChart
          title="Trayectoria Histórica"
          subtitle="Análisis de evolución por categoría Colciencias"
          data={trajectoryData}
          isLoading={isLoading}
        />
      </section>

      {/* ODS Section */}
      <ODSSection
        odsItems={odsData.length > 0 ? odsData : [...ODS_ITEMS]}
        isLoading={isLoading}
      />

      {/* Production Details Section - Table */}
      <section className="space-y-4">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="flex items-center gap-3">
            <h4 className="font-headline font-bold text-lg md:text-xl text-primary">Detalles de producción</h4>
            <span className="bg-blue-100 text-primary text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider">VISTA PÚBLICA</span>
          </div>
          <div className="flex items-center gap-3 w-full md:w-auto">
            <div className="relative flex-1 md:w-64">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm pointer-events-none">search</span>
              <input className="w-full bg-white border border-slate-200 rounded-lg pl-9 pr-4 py-2 text-sm focus:ring-1 focus:ring-primary outline-none" placeholder="Buscar por título..." type="text"/>
            </div>
            <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-semibold text-primary hover:bg-slate-50 transition-colors">
              <span className="material-symbols-outlined text-lg">filter_list</span>
              <span>Filtrar</span>
            </button>
          </div>
        </div>
        
        {/* Table */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200">
                <th className="px-4 md:px-6 py-4 text-[10px] font-bold uppercase text-slate-500 tracking-wider">AÑO</th>
                <th className="px-4 md:px-6 py-4 text-[10px] font-bold uppercase text-slate-500 tracking-wider">TÍTULO</th>
                <th className="px-4 md:px-6 py-4 text-[10px] font-bold uppercase text-slate-500 tracking-wider">TIPO</th>
                <th className="px-4 md:px-6 py-4 text-[10px] font-bold uppercase text-slate-500 tracking-wider hidden md:table-cell">SUBTIPO</th>
                <th className="px-4 md:px-6 py-4 text-[10px] font-bold uppercase text-slate-500 tracking-wider text-right">OPCIONES</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              <tr className="hover:bg-slate-50/50 transition-colors">
                <td className="px-4 md:px-6 py-4 text-sm text-slate-600 font-medium">2023</td>
                <td className="px-4 md:px-6 py-4 text-sm text-primary font-semibold">Impacto de la inmunoterapia en Nefropatía IgA</td>
                <td className="px-4 md:px-6 py-4">
                  <span className="px-2 py-1 bg-[#8b5cf6] text-white text-[10px] font-bold rounded">GNC</span>
                </td>
                <td className="px-4 md:px-6 py-4 text-sm text-slate-500 hidden md:table-cell">Artículo de investigación</td>
                <td className="px-4 md:px-6 py-4 text-right">
                  <button className="text-slate-400 hover:text-primary transition-colors">
                    <span className="material-symbols-outlined">more_vert</span>
                  </button>
                </td>
              </tr>
              <tr className="hover:bg-slate-50/50 transition-colors">
                <td className="px-4 md:px-6 py-4 text-sm text-slate-600 font-medium">2022</td>
                <td className="px-4 md:px-6 py-4 text-sm text-primary font-semibold">Sistema de Monitoreo Remoto para Diálisis</td>
                <td className="px-4 md:px-6 py-4">
                  <span className="px-2 py-1 bg-[#f87171] text-white text-[10px] font-bold rounded">DTI</span>
                </td>
                <td className="px-4 md:px-6 py-4 text-sm text-slate-500 hidden md:table-cell">Registrador de software</td>
                <td className="px-4 md:px-6 py-4 text-right">
                  <button className="text-slate-400 hover:text-primary transition-colors">
                    <span className="material-symbols-outlined">more_vert</span>
                  </button>
                </td>
              </tr>
              <tr className="hover:bg-slate-50/50 transition-colors">
                <td className="px-4 md:px-6 py-4 text-sm text-slate-600 font-medium">2022</td>
                <td className="px-4 md:px-6 py-4 text-sm text-primary font-semibold">Guía Práctica de Cuidados en Enfermedad Renal Crónica</td>
                <td className="px-4 md:px-6 py-4">
                  <span className="px-2 py-1 bg-[#2dd4bf] text-white text-[10px] font-bold rounded">DPC</span>
                </td>
                <td className="px-4 md:px-6 py-4 text-sm text-slate-500 hidden md:table-cell">Manual de divulgación</td>
                <td className="px-4 md:px-6 py-4 text-right">
                  <button className="text-slate-400 hover:text-primary transition-colors">
                    <span className="material-symbols-outlined">more_vert</span>
                  </button>
                </td>
              </tr>
              <tr className="hover:bg-slate-50/50 transition-colors">
                <td className="px-4 md:px-6 py-4 text-sm text-slate-600 font-medium">2021</td>
                <td className="px-4 md:px-6 py-4 text-sm text-primary font-semibold">Taller de Especialización en Trasplante Renal</td>
                <td className="px-4 md:px-6 py-4">
                  <span className="px-2 py-1 bg-[#fbbf24] text-white text-[10px] font-bold rounded">FRH</span>
                </td>
                <td className="px-4 md:px-6 py-4 text-sm text-slate-500 hidden md:table-cell">Curso de posgrado</td>
                <td className="px-4 md:px-6 py-4 text-right">
                  <button className="text-slate-400 hover:text-primary transition-colors">
                    <span className="material-symbols-outlined">more_vert</span>
                  </button>
                </td>
              </tr>
              <tr className="hover:bg-slate-50/50 transition-colors">
                <td className="px-4 md:px-6 py-4 text-sm text-slate-600 font-medium">2020</td>
                <td className="px-4 md:px-6 py-4 text-sm text-primary font-semibold">Estudio Genómico en Población del Caribe Colombiano</td>
                <td className="px-4 md:px-6 py-4">
                  <span className="px-2 py-1 bg-[#8b5cf6] text-white text-[10px] font-bold rounded">GNC</span>
                </td>
                <td className="px-4 md:px-6 py-4 text-sm text-slate-500 hidden md:table-cell">Capítulo de libro</td>
                <td className="px-4 md:px-6 py-4 text-right">
                  <button className="text-slate-400 hover:text-primary transition-colors">
                    <span className="material-symbols-outlined">more_vert</span>
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
          
          {/* Table Footer - Pagination */}
          <div className="px-4 md:px-6 py-4 bg-slate-50/50 border-t border-slate-100 flex flex-col md:flex-row justify-between items-center gap-4 text-sm">
            <p className="text-xs text-slate-500 font-medium">Mostrando del 1 al 5 de 142 resultados</p>
            <nav className="flex items-center gap-1">
              <button className="p-1 text-slate-400 hover:text-primary transition-colors">
                <span className="material-symbols-outlined text-lg">chevron_left</span>
              </button>
              <button className="w-8 h-8 flex items-center justify-center rounded-lg bg-primary text-white font-bold text-xs">1</button>
              <button className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 font-bold text-xs transition-colors">2</button>
              <button className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 font-bold text-xs transition-colors">3</button>
              <button className="p-1 text-slate-400 hover:text-primary transition-colors">
                <span className="material-symbols-outlined text-lg">chevron_right</span>
              </button>
            </nav>
          </div>
        </div>
      </section>
    </>
  );
};

export default GroupsDashboard;
