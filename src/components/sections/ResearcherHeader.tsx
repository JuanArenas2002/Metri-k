import React from 'react';
import { ICONS } from '../../constants';
import type { ResearcherProfile } from '../../types';

interface ResearcherHeaderProps {
  researcher?: ResearcherProfile;
  isLoading?: boolean;
}

const ResearcherHeader: React.FC<ResearcherHeaderProps> = ({
  researcher,
  isLoading = false,
}) => {
  if (isLoading) {
    return (
      <section className="bg-white border border-slate-200 p-4 lg:p-8 rounded-lg shadow-sm animate-pulse">
        <div className="h-32 bg-slate-200 rounded w-full" />
      </section>
    );
  }

  if (!researcher) {
    return <div className="text-center p-8">No researcher data available</div>;
  }

  return (
    <section className="bg-white border border-slate-200 p-4 lg:p-8 rounded-lg shadow-sm">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 lg:gap-8">
        {/* Profile Image & Basic Info */}
        <div className="md:col-span-1 flex flex-col items-center text-center gap-4">
          <div className="w-32 h-32 rounded-full bg-gradient-to-br from-primary to-secondary p-1 flex-shrink-0">
            {researcher.profileImage ? (
              <img
                src={researcher.profileImage}
                alt={researcher.name}
                className="w-full h-full rounded-full object-cover"
              />
            ) : (
              <div className="w-full h-full rounded-full bg-slate-300 flex items-center justify-center text-white font-bold text-2xl">
                {researcher.name.charAt(0)}
              </div>
            )}
          </div>
          <div>
            <h1 className="text-xl lg:text-2xl font-extrabold font-headline text-primary">
              {researcher.name}
            </h1>
            <p className="text-sm text-slate-600 font-medium">{researcher.specialty}</p>
          </div>
        </div>

        {/* Stats & Contact */}
        <div className="md:col-span-3 grid grid-cols-2 sm:grid-cols-3 gap-4">
          {/* H-Index */}
          <div className="bg-white border border-slate-200 p-4 rounded-lg shadow-sm text-center">
            <div className="text-2xl lg:text-3xl font-bold text-primary">{researcher.hIndex}</div>
            <p className="text-xs text-slate-500 font-medium uppercase tracking-wide">H-Index</p>
          </div>

          {/* Citations */}
          <div className="bg-white border border-slate-200 p-4 rounded-lg shadow-sm text-center">
            <div className="text-2xl lg:text-3xl font-bold text-primary">{researcher.citationCount}</div>
            <p className="text-xs text-slate-500 font-medium uppercase tracking-wide">Citas</p>
          </div>

          {/* Documents */}
          <div className="bg-white border border-slate-200 p-4 rounded-lg shadow-sm text-center">
            <div className="text-2xl lg:text-3xl font-bold text-primary">{researcher.documents}</div>
            <p className="text-xs text-slate-500 font-medium uppercase tracking-wide">Documentos</p>
          </div>

          {/* Email */}
          <div className="col-span-2 sm:col-span-1 bg-white border border-slate-200 p-4 rounded-lg shadow-sm flex items-center gap-2 text-center sm:text-left">
            <span className="material-symbols-outlined text-primary flex-shrink-0">{ICONS.EMAIL}</span>
            <div>
              <p className="text-[11px] text-slate-400 uppercase">Email</p>
              <p className="text-xs font-medium text-slate-700 truncate">{researcher.email}</p>
            </div>
          </div>

          {/* Phone */}
          {researcher.phone && (
            <div className="col-span-2 sm:col-span-1 bg-white border border-slate-200 p-4 rounded-lg shadow-sm flex items-center gap-2 text-center sm:text-left">
              <span className="material-symbols-outlined text-primary flex-shrink-0">{ICONS.PHONE}</span>
              <div>
                <p className="text-[11px] text-slate-400 uppercase">Teléfono</p>
                <p className="text-xs font-medium text-slate-700">{researcher.phone}</p>
              </div>
            </div>
          )}

          {/* Group */}
          <div className="col-span-2 sm:col-span-1 bg-white border border-slate-200 p-4 rounded-lg shadow-sm flex items-center gap-2 text-center sm:text-left">
            <span className="material-symbols-outlined text-primary flex-shrink-0">{ICONS.PEOPLE}</span>
            <div>
              <p className="text-[11px] text-slate-400 uppercase">Grupo</p>
              <p className="text-xs font-medium text-slate-700 truncate">{researcher.groupName}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Bio */}
      {researcher.bio && (
        <div className="mt-6 lg:mt-8 pt-6 lg:pt-8 border-t border-slate-200">
          <p className="text-sm text-slate-700 leading-relaxed">{researcher.bio}</p>
        </div>
      )}

      {/* Bibliographic Database IDs */}
      <div className="mt-6 lg:mt-8 pt-6 lg:pt-8 border-t border-slate-200">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Identificadores Bibliográficos</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {/* ORCID */}
          {researcher.orcid && (
            <a
              href={`https://orcid.org/${researcher.orcid}`}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-gradient-to-br from-slate-50 to-slate-100 border border-slate-200 p-3 rounded-lg hover:shadow-md hover:border-primary transition-all duration-200 group"
            >
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider group-hover:text-primary mb-1">ORCID</p>
              <p className="text-xs font-mono font-semibold text-slate-800 truncate group-hover:text-primary">{researcher.orcid}</p>
            </a>
          )}

          {/* Scopus */}
          {researcher.scopusId && (
            <a
              href={`https://www.scopus.com/authid/detail.uri?authorId=${researcher.scopusId}`}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-gradient-to-br from-slate-50 to-slate-100 border border-slate-200 p-3 rounded-lg hover:shadow-md hover:border-primary transition-all duration-200 group"
            >
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider group-hover:text-primary mb-1">Scopus</p>
              <p className="text-xs font-mono font-semibold text-slate-800 truncate group-hover:text-primary">{researcher.scopusId}</p>
            </a>
          )}

          {/* Web of Science */}
          {researcher.wosId && (
            <a
              href={`https://www.webofscience.com/wos/author/record/${researcher.wosId}`}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-gradient-to-br from-slate-50 to-slate-100 border border-slate-200 p-3 rounded-lg hover:shadow-md hover:border-primary transition-all duration-200 group"
            >
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider group-hover:text-primary mb-1">Web of Science</p>
              <p className="text-xs font-mono font-semibold text-slate-800 truncate group-hover:text-primary">{researcher.wosId}</p>
            </a>
          )}

          {/* OpenAlex */}
          {researcher.openalexId && (
            <a
              href={researcher.openalexId}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-gradient-to-br from-slate-50 to-slate-100 border border-slate-200 p-3 rounded-lg hover:shadow-md hover:border-primary transition-all duration-200 group"
            >
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider group-hover:text-primary mb-1">OpenAlex</p>
              <p className="text-xs font-mono font-semibold text-slate-800 truncate group-hover:text-primary">
                {researcher.openalexId.split('/').pop()}
              </p>
            </a>
          )}

          {/* CVLac */}
          {researcher.cvlacId && (
            <a
              href={`https://scienti.colciencias.gov.co/cvlac/visualizador/generarCurriculoCv.do?cod_rh=${researcher.cvlacId}`}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-gradient-to-br from-slate-50 to-slate-100 border border-slate-200 p-3 rounded-lg hover:shadow-md hover:border-primary transition-all duration-200 group"
            >
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider group-hover:text-primary mb-1">CVLac</p>
              <p className="text-xs font-mono font-semibold text-slate-800 truncate group-hover:text-primary">{researcher.cvlacId}</p>
            </a>
          )}
        </div>
      </div>

      {/* Social Links */}
      {researcher.socialLinks && (
        <div className="mt-6 lg:mt-8 flex flex-wrap gap-3">
          {researcher.socialLinks.orcid && (
            <a
              href={researcher.socialLinks.orcid}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg shadow-sm hover:shadow-md transition-all"
            >
              <span className="text-xs font-bold text-slate-600 uppercase">ORCID</span>
            </a>
          )}
          {researcher.socialLinks.googleScholar && (
            <a
              href={researcher.socialLinks.googleScholar}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg shadow-sm hover:shadow-md transition-all"
            >
              <span className="text-xs font-bold text-slate-600 uppercase">Google Scholar</span>
            </a>
          )}
          {researcher.socialLinks.researchGate && (
            <a
              href={researcher.socialLinks.researchGate}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg shadow-sm hover:shadow-md transition-all"
            >
              <span className="text-xs font-bold text-slate-600 uppercase">ResearchGate</span>
            </a>
          )}
          {researcher.socialLinks.linkedin && (
            <a
              href={researcher.socialLinks.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg shadow-sm hover:shadow-md transition-all"
            >
              <span className="text-xs font-bold text-slate-600 uppercase">LinkedIn</span>
            </a>
          )}
        </div>
      )}
    </section>
  );
};

export default ResearcherHeader;
