import React from 'react';
import Badge from '../common/Badge';
import { ICONS } from '../../constants';
import type { ResearchProject } from '../../types';

interface ProjectsSectionProps {
  projects?: ResearchProject[];
  isLoading?: boolean;
}

const ProjectsSection: React.FC<ProjectsSectionProps> = ({
  projects = [],
  isLoading = false,
}) => {
  if (isLoading) {
    return (
      <section className="space-y-4 animate-pulse">
        <div className="h-8 bg-slate-200 rounded w-1/3" />
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-28 bg-slate-200 rounded-lg" />
        ))}
      </section>
    );
  }

  if (projects.length === 0) {
    return (
      <section className="bg-white p-6 lg:p-8 rounded-lg ghost-shadow text-center text-slate-500">
        <span className="material-symbols-outlined text-4xl mb-2 opacity-20">{ICONS.WORK_PROJECTS}</span>
        <p className="text-sm">No projects found</p>
      </section>
    );
  }

  const getStatusColor = (
    status: ResearchProject['status']
  ): 'default' | 'success' | 'warning' | 'error' | 'info' => {
    const colorMap: Record<ResearchProject['status'], 'default' | 'success' | 'warning' | 'error' | 'info'> = {
      active: 'success',
      completed: 'info',
      paused: 'warning',
    };
    return colorMap[status];
  };

  return (
    <section className="space-y-4">
      <h2 className="text-2xl font-bold font-headline text-primary">Proyectos</h2>
      <div className="space-y-3">
        {projects.map((project) => (
          <div key={project.id} className="bg-white p-4 lg:p-6 rounded-lg ghost-shadow hover:shadow-md transition-all">
            <div className="flex flex-col gap-3">
              {/* Title and Role */}
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                <h3 className="font-semibold text-slate-800 text-base leading-tight flex-1">
                  {project.title}
                </h3>
                <div className="flex flex-wrap gap-2 flex-shrink-0">
                  <Badge variant={getStatusColor(project.status)} text={project.status.toUpperCase()} />
                  <Badge
                    variant="default"
                    text={
                      project.role === 'principal'
                        ? 'Investigador Principal'
                        : project.role === 'co-researcher'
                          ? 'Co-investigador'
                          : 'Consultor'
                    }
                  />
                </div>
              </div>

              {/* Dates and Budget */}
              <div className="flex flex-col sm:flex-row sm:items-center gap-3 text-xs text-slate-600">
                <div className="flex items-center gap-1">
                  <span className="material-symbols-outlined text-sm">{ICONS.CALENDAR}</span>
                  <span>
                    {new Date(project.startDate).getFullYear()}
                    {project.endDate ? ` - ${new Date(project.endDate).getFullYear()}` : ' - Actual'}
                  </span>
                </div>
                {project.budget && (
                  <div className="flex items-center gap-1">
                    <span className="material-symbols-outlined text-sm">{ICONS.ATTACH_MONEY}</span>
                    <span>${(project.budget / 1000000).toFixed(1)}M</span>
                  </div>
                )}
              </div>

              {/* ODS Related */}
              {project.odsRelated && project.odsRelated.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-2">
                  {project.odsRelated.map((odsCode) => (
                    <span key={odsCode} className="bg-slate-100 px-2 py-1 rounded text-xs font-medium text-slate-700">
                      ODS {odsCode}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default ProjectsSection;
