import React, { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import ResearcherHeader from '../components/sections/ResearcherHeader';
import PublicationsSection from '../components/sections/PublicationsSection';
import ProjectsSection from '../components/sections/ProjectsSection';
import ExperienceSection from '../components/sections/ExperienceSection';
import CertificationsSection from '../components/sections/CertificationsSection';
import CollaboratorsSection from '../components/sections/CollaboratorsSection';
import OdsContributionsSection from '../components/sections/OdsContributionsSection';
import { useResearcherProfile } from '../hooks/useResearcherProfile';

/**
 * ResearcherProfile Page
 * Complete researcher profile view with all sections
 * Route: /investigador/:id
 * Fully componentized and API-ready (remove mock data when backend is ready)
 */
const ResearcherProfile: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const {
    profile,
    publications,
    projects,
    experience,
    certifications,
    collaborators,
    odsContributions,
    isLoading,
  } = useResearcherProfile(id);

  // TODO: Replace with API call using researcherId from route params
  // Call API to fetch full profile data when ready
  useEffect(() => {
    // Example API call structure:
    // const data = await fetch(`/api/researchers/${id}`);
    // Then use setters: setProfile(data.researcher), setPublications(data.publications), etc.
  }, [id]);

  return (
    <>
      {/* Breadcrumb Navigation */}
      <nav className="flex text-xs font-medium text-slate-500 gap-2 mb-8">
        <button 
          onClick={() => navigate('/investigadores')}
          className="hover:text-primary cursor-pointer hover:underline"
        >
          Investigadores
        </button>
        <span>&gt;</span>
        <span className="text-slate-800 font-bold">{profile?.name || 'Cargando...'}</span>
      </nav>

      {/* Researcher Header Section */}
      <ResearcherHeader researcher={profile} isLoading={isLoading} />

          {/* Group Section */}
          {profile?.groupName && (
            <div className="bg-white border border-slate-200 border-l-4 border-l-primary rounded-lg p-6 mb-8 shadow-sm">
              <h2 className="text-xl font-bold text-slate-800 tracking-tight flex items-baseline gap-2">
                {profile.groupName}
                {profile.groupId && <span className="text-sm font-medium text-slate-500">- {profile.groupId}</span>}
              </h2>
            </div>
          )}

      {/* Production and Trajectory Charts - Two Columns */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {/* Production by Type */}
        <div className="bg-white border border-slate-200 rounded-lg p-6 shadow-sm">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h3 className="font-bold text-lg text-slate-800">Producción por Tipología</h3>
              <p className="text-xs font-medium text-slate-400">Producción científica</p>
            </div>
          </div>
          <div className="h-64 flex items-end justify-between px-2 gap-3">
            <div className="flex-1 flex items-end justify-around h-full">
              {[110, 145, 80, 50].map((value, idx) => (
                <div key={idx} className="flex flex-col items-center gap-2 w-full group">
                  <div className="relative w-full h-full flex flex-col items-center justify-end">
                    <div className="w-8 rounded-t-lg transition-all duration-300 hover:brightness-110 shadow-sm" 
                         style={{height: `${(value / 200) * 100}%`, background: `linear-gradient(to top, hsl(${idx * 90}, 70%, 50%), hsl(${idx * 90}, 70%, 60%))` }}>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold text-slate-500">Tipo {idx + 1}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Trajectory */}
        <div className="bg-white border border-slate-200 rounded-lg p-6 shadow-sm">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h3 className="font-bold text-lg text-slate-800">Trayectoria</h3>
              <p className="text-xs font-medium text-slate-400">Evolución del investigador</p>
            </div>
          </div>
          <div className="h-64 flex items-center justify-between px-4">
            <svg className="w-full h-full" viewBox="0 0 400 100" preserveAspectRatio="none">
              <defs>
                <linearGradient id="gradient" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.2" />
                  <stop offset="100%" stopColor="#3b82f6" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path d="M 0 60 Q 50 50 100 45 Q 150 40 200 30 Q 250 20 300 10 Q 350 0 400 -5 L 400 100 L 0 100 Z" fill="url(#gradient)" />
              <path d="M 0 60 Q 50 50 100 45 Q 150 40 200 30 Q 250 20 300 10 Q 350 0 400 -5" fill="none" stroke="#60a5fa" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </div>
        </div>
      </div>

      {/* Research Production */}
      <section className="mb-8">
        <h3 className="text-xl font-bold text-slate-800 mb-6 tracking-tight">Producción Investigativa</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-6">
          <div className="bg-white border border-slate-200 rounded-lg p-6 flex flex-col justify-between shadow-sm">
            <div className="flex justify-between items-start mb-2">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Nuevo Conocimiento</span>
              <span className="material-symbols-outlined text-primary/20 text-3xl">description</span>
            </div>
            <div className="text-center py-4">
              <span className="text-4xl font-extrabold text-slate-800">148</span>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-lg p-6 flex flex-col justify-between shadow-sm">
            <div className="flex justify-between items-start mb-2">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Desarrollo Tecnológico</span>
              <span className="material-symbols-outlined text-primary/20 text-3xl">settings</span>
            </div>
            <div className="text-center py-4">
              <span className="text-4xl font-extrabold text-slate-800">37</span>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-lg p-6 flex flex-col justify-between shadow-sm">
            <div className="flex justify-between items-start mb-2">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Apropiación</span>
              <span className="material-symbols-outlined text-primary/20 text-3xl">group</span>
            </div>
            <div className="text-center py-4">
              <span className="text-4xl font-extrabold text-slate-800">52</span>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-lg p-6 flex flex-col justify-between shadow-sm">
            <div className="flex justify-between items-start mb-2">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Formación</span>
              <span className="material-symbols-outlined text-primary/20 text-3xl">school</span>
            </div>
            <div className="text-center py-4">
              <span className="text-4xl font-extrabold text-slate-800">26</span>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-lg p-6 flex flex-col justify-between shadow-sm">
            <div className="flex justify-between items-start mb-2">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Proyectos</span>
              <span className="material-symbols-outlined text-primary/20 text-3xl">folder_shared</span>
            </div>
            <div className="text-center py-4">
              <span className="text-4xl font-extrabold text-slate-800">15</span>
            </div>
          </div>
        </div>
      </section>

      {/* ODS Section */}
      <OdsContributionsSection odsContributions={odsContributions} isLoading={isLoading} />

      {/* Main Content Grid - 2 columns on desktop */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Left Column - 2 cols on lg */}
        <div className="lg:col-span-2 space-y-6">
          {/* Publications */}
          <PublicationsSection publications={publications} isLoading={isLoading} />
        </div>

        {/* Right Column - 1 col on lg */}
        <div className="space-y-6">
          {/* Projects in sidebar */}
          <ProjectsSection projects={projects} isLoading={isLoading} />
        </div>
      </div>

      {/* Bottom Row - 2 columns */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <ExperienceSection experience={experience} isLoading={isLoading} />
        <CertificationsSection certifications={certifications} isLoading={isLoading} />
      </div>

      {/* Collaborators */}
      <CollaboratorsSection collaborators={collaborators} isLoading={isLoading} />
    </>
  );
};

export default ResearcherProfile;
