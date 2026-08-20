import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import AuthorGruposGrafo from './AuthorGruposGrafo';
import GrupoDetalleDrawer from './GrupoDetalleDrawer';
import type { GrupoRead, GrupoGruplacProduccion } from '../../types/authors';

interface AuthorGruposSectionProps {
  authorId: string | number;
  /** Nombre para el nodo central del grafo. */
  authorName?: string;
  /**
   * Grupos que declararon sus publicaciones, desde la extracción de GrupLAC.
   * Los trae la página junto con el resto de la producción: pedirlos otra vez
   * aquí sería una segunda llamada para los mismos datos.
   */
  grupos?: GrupoGruplacProduccion[];
  /** Clases del contenedor. Se sobreescribe para montarla en la barra lateral. */
  className?: string;
  /** Alto del grafo. Menor en columnas estrechas. */
  grafoClassName?: string;
}

/**
 * Grupos del investigador en el perfil: los declarados (editables desde el
 * modal) y los detectados en la extracción de GrupLAC, como mapa de nodos. Si
 * no hay ninguno, no pinta nada — ponytail: sin estado vacío para una sección
 * accesoria.
 */
const AuthorGruposSection: React.FC<AuthorGruposSectionProps> = ({
  authorId,
  authorName,
  grupos = [],
  className = 'card p-6 mb-6',
  grafoClassName,
}) => {
  const [declarados, setDeclarados] = useState<GrupoRead[]>([]);
  // Grupo abierto en la ficha lateral.
  const [abierto, setAbierto] = useState<{ cod: string; nombre?: string | null } | null>(null);

  useEffect(() => {
    let vivo = true;
    api
      .getAuthorGrupos(authorId)
      .catch(() => [] as GrupoRead[])
      .then((d) => {
        if (vivo) setDeclarados(d);
      });
    return () => {
      vivo = false;
    };
  }, [authorId]);

  if (declarados.length === 0 && grupos.length === 0) return null;

  return (
    <section className={className}>
      <div className="flex items-center gap-3 mb-4">
        <div className="w-8 h-8 rounded-md flex items-center justify-center flex-shrink-0 bg-accent-soft">
          <span className="material-symbols-outlined text-[16px] text-accent">diversity_3</span>
        </div>
        <h3 className="text-lg font-semibold tracking-tight text-fg font-display">
          Grupos de investigación
        </h3>
      </div>

      {declarados.length > 0 && (
        <div>
          <p className="text-2xs uppercase font-medium tracking-uppercase mb-2 text-fg-muted">
            Pertenencia registrada
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {declarados.map((g) => (
              <button
                key={g.cod_grupo_gr}
                type="button"
                onClick={() => setAbierto({ cod: g.cod_grupo_gr, nombre: g.nme_grupo_gr })}
                className="card p-3 text-left hover:border-accent transition-colors cursor-pointer
                           flex items-start gap-2.5 min-w-0"
              >
                <span className="w-7 h-7 rounded-md flex items-center justify-center flex-shrink-0 bg-accent-soft">
                  <span className="material-symbols-outlined text-[15px] text-accent">groups</span>
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-medium text-fg truncate">
                    {g.nme_grupo_gr || g.cod_grupo_gr}
                  </span>
                  <span className="block text-xs font-mono text-fg-muted">{g.cod_grupo_gr}</span>
                </span>
                <span className="material-symbols-outlined text-[16px] text-fg-subtle ml-auto flex-shrink-0">
                  chevron_right
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* flex-1 + min-h-0: el grafo absorbe el alto sobrante de la columna. */}
      {grupos.length > 0 && (
        <div
          className={`flex-1 flex flex-col min-h-0 ${
            declarados.length > 0 ? 'mt-6 pt-6 border-t border-border' : ''
          }`}
        >
          <p className="text-2xs uppercase font-medium tracking-uppercase mb-1 text-fg-muted">
            Declarados en GrupLAC
          </p>
          <p className="text-xs text-fg-subtle mb-2">
            {grupos.length} grupo{grupos.length === 1 ? '' : 's'} · el tamaño del nodo es el número
            de publicaciones. Pulsa un nodo para ver la ficha del grupo; arrastra para mover.
          </p>
          <AuthorGruposGrafo
            authorName={authorName}
            grupos={grupos}
            className={grafoClassName}
            onSelectGrupo={(cod, nombre) => setAbierto({ cod, nombre })}
          />
        </div>
      )}

      <GrupoDetalleDrawer
        cod={abierto?.cod ?? null}
        nombre={abierto?.nombre}
        onClose={() => setAbierto(null)}
      />
    </section>
  );
};

export default AuthorGruposSection;
