import { useNavigate } from 'react-router-dom';
import useResearchers from '../hooks/useResearchers';

export default function ResearchersList() {
  const navigate = useNavigate();
  const { researchers, isLoading, error } = useResearchers({ limit: 12 });

  const handleResearcherClick = (id: number) => {
    navigate(`/investigador/${id}`);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Cargando investigadores...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center text-red-600">
          <p className="font-semibold mb-2">Error al cargar</p>
          <p className="text-sm">{error}</p>
        </div>
      </div>
    );
  }

  if (researchers.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-center">
        <span className="material-symbols-outlined text-6xl text-gray-300 mb-4">
          person_search
        </span>
        <h2 className="text-xl font-semibold text-gray-700 mb-2">Sin investigadores</h2>
        <p className="text-gray-500">
          {error ? 'Error al cargar investigadores' : 'No hay investigadores disponibles'}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6 lg:space-y-8">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold text-gray-900">Investigadores</h1>
        <p className="text-gray-600 text-base md:text-lg">
          Conoce a nuestro equipo de investigadores
        </p>
      </div>

      {/* Researchers Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6 lg:gap-8">
        {researchers.map((researcher) => (
          <div
            key={researcher.id}
            onClick={() => handleResearcherClick(researcher.id)}
            className="bg-white rounded-lg border border-slate-200 p-6 lg:p-8 cursor-pointer hover:shadow-lg hover:-translate-y-1 transition-all duration-200 hover:border-blue-300"
          >
            {/* Avatar - Icon placeholder */}
            <div className="flex justify-center mb-4">
              <div className="w-24 h-24 md:w-28 md:h-28 lg:w-32 lg:h-32 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white">
                <span className="material-symbols-outlined text-5xl md:text-6xl">person</span>
              </div>
            </div>

            {/* Info */}
            <div className="text-center space-y-2">
              <h3 className="text-lg md:text-xl font-semibold text-gray-900 truncate">
                {researcher.name}
              </h3>
              <p className="text-sm md:text-base text-blue-600 font-medium">
                Publicaciones: {researcher.pub_count}
              </p>
              {researcher.orcid && (
                <p className="text-xs md:text-sm text-gray-500">
                  ORCID: {researcher.orcid}
                </p>
              )}
              <div className="pt-2 border-t border-slate-100">
                <p className="text-xs text-gray-400">
                  ID: {researcher.id}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
