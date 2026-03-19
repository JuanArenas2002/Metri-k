import React from 'react';
import Badge from '../common/Badge';
import { ICONS } from '../../constants';
import type { Publication } from '../../types';

interface PublicationsSectionProps {
  publications?: Publication[];
  isLoading?: boolean;
}

const PublicationsSection: React.FC<PublicationsSectionProps> = ({
  publications = [],
  isLoading = false,
}) => {
  if (isLoading) {
    return (
      <section className="space-y-4 animate-pulse">
        <div className="h-8 bg-slate-200 rounded w-1/3" />
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-24 bg-slate-200 rounded-lg" />
        ))}
      </section>
    );
  }

  if (publications.length === 0) {
    return (
      <section className="bg-white p-6 lg:p-8 rounded-lg ghost-shadow text-center text-slate-500">
        <span className="material-symbols-outlined text-4xl mb-2 opacity-20">{ICONS.ARTICLE}</span>
        <p className="text-sm">No publications found</p>
      </section>
    );
  }

  const getTypeColor = (type: Publication['type']): 'default' | 'success' | 'warning' | 'error' | 'info' => {
    const typeMap: Record<Publication['type'], 'default' | 'success' | 'warning' | 'error' | 'info'> = {
      journal: 'info',
      conference: 'success',
      book: 'warning',
      article: 'default',
    };
    return typeMap[type];
  };

  return (
    <section className="space-y-4">
      <h2 className="text-2xl font-bold font-headline text-primary">Publicaciones</h2>
      <div className="space-y-3">
        {publications.map((pub) => (
          <div key={pub.id} className="bg-white p-4 lg:p-6 rounded-lg ghost-shadow hover:shadow-md transition-all">
            <div className="flex flex-col gap-3">
              {/* Title and Badges */}
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                <h3 className="font-semibold text-slate-800 text-base leading-tight flex-1">
                  {pub.title}
                </h3>
                <div className="flex flex-wrap gap-2 flex-shrink-0">
                  <Badge variant={getTypeColor(pub.type)} text={pub.type.toUpperCase()} />
                  <Badge
                    variant={pub.status === 'published' ? 'success' : 'warning'}
                    text={pub.status === 'published' ? 'Publicado' : pub.status === 'in_press' ? 'En prensa' : 'Pendiente'}
                  />
                </div>
              </div>

              {/* Details */}
              <div className="flex flex-col sm:flex-row sm:items-center gap-3 text-xs text-slate-600">
                <div className="flex items-center gap-1">
                  <span className="material-symbols-outlined text-sm">{ICONS.CALENDAR}</span>
                  <span>{pub.year}</span>
                </div>
                {pub.journal && (
                  <div className="flex items-center gap-1">
                    <span className="material-symbols-outlined text-sm">{ICONS.DESCRIPTION}</span>
                    <span className="truncate">{pub.journal}</span>
                  </div>
                )}
                {pub.doi && (
                  <div className="flex items-center gap-1">
                    <span className="material-symbols-outlined text-sm">{ICONS.LINK}</span>
                    <code className="bg-slate-100 px-2 py-1 rounded text-[10px] truncate">{pub.doi}</code>
                  </div>
                )}
              </div>

              {/* URL */}
              {pub.url && (
                <a
                  href={pub.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-primary text-xs font-semibold hover:underline w-fit"
                >
                  <span className="material-symbols-outlined text-sm">{ICONS.OPEN_IN_NEW}</span>
                  Ver publicación
                </a>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default PublicationsSection;
