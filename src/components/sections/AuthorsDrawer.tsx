import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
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
  const navigate = useNavigate();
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
            aria-label="Buscar autor por nombre"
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
                className="flex items-center gap-3 p-3 rounded-xl transition-shadow"
                style={{
                  background: 'rgba(255,255,255,0.92)',
                  border: '1px solid rgba(203,213,225,0.5)',
                  boxShadow: '0 1px 4px rgba(15,23,42,0.05)',
                }}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.boxShadow = '0 4px 12px rgba(15,23,42,0.1)'; }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.boxShadow = '0 1px 4px rgba(15,23,42,0.05)'; }}
              >
                {/* Avatar */}
                <div
                  className="w-11 h-11 rounded-full flex items-center justify-center font-extrabold text-lg flex-shrink-0"
                  style={{
                    background: a.is_institutional
                      ? 'linear-gradient(135deg, #1E40AF 0%, #3B82F6 100%)'
                      : 'rgba(203,213,225,0.35)',
                    color: a.is_institutional ? 'white' : '#64748B',
                    boxShadow: a.is_institutional ? '0 2px 8px rgba(30,64,175,0.3)' : 'none',
                    fontFamily: "'Fira Code', monospace",
                  }}
                  title={a.is_institutional ? 'Autor institucional' : 'Autor externo'}
                >
                  {a.author_name.slice(0, 2).toUpperCase()}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  {/* Name — clickable for institutional */}
                  {a.is_institutional ? (
                    <button type="button"
                      onClick={() => { onClose(); navigate(`/investigador/${a.author_id}`); }}
                      className="font-bold truncate text-[14px] text-left cursor-pointer hover:underline transition-colors block w-full"
                      style={{ color: '#1E40AF', background: 'none', border: 'none', padding: 0 }}
                      title={`Ver perfil de ${a.author_name}`}
                    >
                      {a.author_name}
                    </button>
                  ) : (
                    <div className="font-bold truncate text-[14px]" style={{ color: '#1E3A8A' }}>{a.author_name}</div>
                  )}

                  <div className="text-xs truncate mt-0.5" style={{ color: a.is_institutional ? '#3B82F6' : '#94A3B8' }}>
                    {a.is_institutional ? 'Institucional' : 'Externo'} · Posición {a.author_position + 1}
                  </div>

                  {/* External links */}
                  <div className="flex flex-wrap gap-2 mt-1.5">
                    {a.orcid && (
                      <a href={`https://orcid.org/${a.orcid}`} target="_blank" rel="noopener noreferrer"
                        className="text-[10px] font-semibold hover:underline" style={{ color: '#16A34A' }}>ORCID</a>
                    )}
                    {a.openalex_id && (
                      <a href={`https://openalex.org/${a.openalex_id}`} target="_blank" rel="noopener noreferrer"
                        className="text-[10px] font-semibold hover:underline" style={{ color: '#1D4ED8' }}>OpenAlex</a>
                    )}
                    {a.scopus_id && (
                      <a href={`https://www.scopus.com/authid/detail.uri?authorId=${a.scopus_id}`} target="_blank" rel="noopener noreferrer"
                        className="text-[10px] font-semibold hover:underline" style={{ color: '#C2410C' }}>Scopus</a>
                    )}
                    {a.wos_id && <span className="text-[10px] font-semibold" style={{ color: '#0369A1' }}>WoS</span>}
                    {a.cvlac_id && <span className="text-[10px] font-semibold" style={{ color: '#B91C1C' }}>CvLAC</span>}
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
