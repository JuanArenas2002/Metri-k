import { useLocation } from 'react-router-dom';

interface PagePlaceholderProps {
  title: string;
  description?: string;
}

export default function PagePlaceholder({ title, description }: PagePlaceholderProps) {
  const location = useLocation();

  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-140px)]">
      {/* Card */}
      <div
        className="relative overflow-hidden rounded-3xl p-10 md:p-14 max-w-lg w-full mx-auto text-center"
        style={{
          background: 'rgba(255,255,255,0.88)',
          border: '1px solid rgba(203,213,225,0.6)',
          boxShadow: '0 8px 40px rgba(15,23,42,0.08)',
        }}
      >
        {/* Top gradient bar */}
        <div
          className="absolute top-0 left-0 right-0 h-1 rounded-t-3xl"
          style={{ background: 'linear-gradient(90deg, #1E40AF 0%, #3B82F6 50%, #60A5FA 100%)' }}
        />

        {/* Decorative glow */}
        <div
          className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-32 pointer-events-none"
          style={{ background: 'radial-gradient(ellipse, rgba(59,130,246,0.1) 0%, transparent 70%)' }}
        />

        {/* Icon */}
        <div
          className="w-16 h-16 rounded-2xl mx-auto mb-6 flex items-center justify-center"
          style={{
            background: 'linear-gradient(135deg, rgba(30,64,175,0.1) 0%, rgba(59,130,246,0.08) 100%)',
            border: '1px solid rgba(30,64,175,0.12)',
          }}
        >
          <span
            className="material-symbols-outlined text-[32px]"
            style={{ color: '#3B82F6' }}
          >
            construction
          </span>
        </div>

        {/* Title */}
        <h1
          className="text-2xl font-bold mb-2"
          style={{ fontFamily: "'Fira Code', monospace", color: '#1E3A8A' }}
        >
          {title}
        </h1>

        {description && (
          <p className="text-sm mb-5 leading-relaxed" style={{ color: '#64748B' }}>
            {description}
          </p>
        )}

        {/* Status chip */}
        <div className="inline-flex items-center gap-2 mb-6">
          <span
            className="w-1.5 h-1.5 rounded-full pulse-dot"
            style={{ background: '#F59E0B' }}
          />
          <span
            className="text-[11px] font-bold uppercase tracking-wider"
            style={{ color: '#D97706' }}
          >
            En desarrollo
          </span>
        </div>

        {/* Route */}
        <div
          className="px-4 py-2.5 rounded-xl"
          style={{ background: 'rgba(15,23,42,0.04)', border: '1px solid rgba(203,213,225,0.5)' }}
        >
          <p className="text-[11px]" style={{ color: '#94A3B8' }}>
            Ruta:{' '}
            <span
              className="font-semibold"
              style={{ fontFamily: "'Fira Code', monospace", color: '#3B82F6' }}
            >
              {location.pathname}
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}
