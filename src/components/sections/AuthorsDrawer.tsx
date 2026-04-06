import React, { useState, useMemo } from 'react';
import { FiUsers } from 'react-icons/fi';
import Drawer from '../ui/Drawer';

export interface Author {
  author_id: number;
  author_name: string;
  is_institutional: boolean;
  author_position: number;
  orcid?: string;
  openalex_id?: string;
  scopus_id?: string;
  wos_id?: string;
  cvlac_id?: string;
  profile_links?: Record<string, any>;
}

interface AuthorsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  authors: Author[];
  loading?: boolean;
}

const AuthorsDrawer: React.FC<AuthorsDrawerProps> = ({ isOpen, onClose, authors, loading }) => {
  const [search, setSearch] = useState('');
  const filtered = useMemo(() => {
    let arr = authors;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      arr = arr.filter(a => a.author_name.toLowerCase().includes(q));
    }
    // Ordenar: institucionales primero, luego externos, ambos por posición
    return arr.slice().sort((a, b) => {
      if (a.is_institutional === b.is_institutional) {
        return a.author_position - b.author_position;
      }
      return a.is_institutional ? -1 : 1;
    });
  }, [authors, search]);

  return (
    <Drawer
      isOpen={isOpen}
      onClose={onClose}
      title={
        <span className="flex items-center gap-2 text-[17px] font-extrabold text-blue-700" style={{letterSpacing: '.5px'}}>
          <FiUsers size={22} />
          Equipo de autores
        </span>
      }
      icon={null}
      width="min(420px, 100vw)"
    >
      <div className="p-0">
        {/* Buscador */}
        <div className="px-5 pt-5 pb-2">
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Buscar autor por nombre..."
            className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-[var(--color-surface)] text-[15px] text-[var(--color-on-surface)] focus:ring-2 focus:ring-[var(--color-primary)] focus:border-transparent outline-none shadow-sm"
            style={{ fontFamily: 'Inter, sans-serif' }}
          />
        </div>
        {loading ? (
          <div className="text-center py-10 text-slate-400">Cargando autores...</div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-10 text-slate-400">No se encontraron autores</div>
        ) : (
          <ul className="space-y-3 px-3 pb-4 pt-1">
            {filtered.map((a) => (
              <li
                key={a.author_id}
                className="flex items-center gap-3 p-3 rounded-xl border border-slate-200 bg-white shadow-sm hover:shadow-md transition-shadow"
              >
                <div
                  className={`w-11 h-11 rounded-full flex items-center justify-center font-extrabold text-lg shadow ${a.is_institutional ? 'bg-blue-100 text-blue-800' : 'bg-slate-100 text-slate-500'}`}
                  title={a.is_institutional ? 'Autor institucional' : 'Autor externo'}
                >
                  {a.author_name.slice(0, 2).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-bold text-slate-800 truncate text-[15px]">{a.author_name}</div>
                  <div className={`text-xs truncate ${a.is_institutional ? 'text-blue-600' : 'text-slate-400'}`}
                  >
                    {a.is_institutional ? 'Institucional' : 'Externo'} · Posición {a.author_position + 1}
                  </div>
                  <div className="flex flex-wrap gap-2 mt-1">
                    {a.orcid && <a href={`https://orcid.org/${a.orcid}`} target="_blank" rel="noopener noreferrer" className="text-xs text-green-700 underline">ORCID</a>}
                    {a.openalex_id && <a href={`https://openalex.org/${a.openalex_id}`} target="_blank" rel="noopener noreferrer" className="text-xs text-blue-700 underline">OpenAlex</a>}
                    {a.scopus_id && <a href={`https://www.scopus.com/authid/detail.uri?authorId=${a.scopus_id}`} target="_blank" rel="noopener noreferrer" className="text-xs text-orange-700 underline">Scopus</a>}
                    {a.wos_id && <span className="text-xs text-sky-700">WoS</span>}
                    {a.cvlac_id && <span className="text-xs text-red-700">CvLAC</span>}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Drawer>
  );
};

export default AuthorsDrawer;
