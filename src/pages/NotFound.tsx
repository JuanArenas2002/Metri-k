import { useNavigate } from 'react-router-dom';

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <div
      className="flex flex-col items-center justify-center min-h-screen relative overflow-hidden"
      style={{ background: 'linear-gradient(165deg, #0D1829 0%, #0F2447 60%, #0D1829 100%)' }}
    >
      {/* Background glow effects */}
      <div
        className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] pointer-events-none"
        style={{ background: 'radial-gradient(ellipse, rgba(59,130,246,0.12) 0%, transparent 65%)' }}
      />
      <div
        className="absolute bottom-1/4 left-1/4 w-[300px] h-[300px] pointer-events-none"
        style={{ background: 'radial-gradient(ellipse, rgba(30,64,175,0.10) 0%, transparent 65%)' }}
      />

      {/* Card */}
      <div
        className="relative text-center p-10 md:p-16 rounded-3xl max-w-md w-full mx-4 animate-fade-up"
        style={{
          background: 'rgba(255,255,255,0.05)',
          border: '1px solid rgba(255,255,255,0.10)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          boxShadow: '0 24px 64px rgba(0,0,0,0.3)',
        }}
      >
        {/* Top glow line */}
        <div
          className="absolute top-0 left-1/2 -translate-x-1/2 w-40 h-px"
          style={{ background: 'linear-gradient(90deg, transparent, rgba(96,165,250,0.6), transparent)' }}
        />

        {/* 404 number */}
        <div
          className="text-8xl font-extrabold mb-2 leading-none"
          style={{
            fontFamily: "'Fira Code', monospace",
            background: 'linear-gradient(135deg, #60A5FA 0%, #3B82F6 40%, rgba(96,165,250,0.4) 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
            filter: 'drop-shadow(0 0 24px rgba(96,165,250,0.5))',
          }}
        >
          404
        </div>

        <h2
          className="text-xl font-bold mb-3"
          style={{ fontFamily: "'Fira Code', monospace", color: 'rgba(255,255,255,0.90)' }}
        >
          Página no encontrada
        </h2>

        <p className="text-sm mb-8 leading-relaxed" style={{ color: 'rgba(255,255,255,0.45)' }}>
          La ruta que buscas no existe o fue movida. Vuelve al inicio para continuar.
        </p>

        <button
          onClick={() => navigate('/')}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm cursor-pointer transition-all duration-200 hover:-translate-y-0.5"
          style={{
            background: 'linear-gradient(135deg, #1E40AF 0%, #3B82F6 100%)',
            color: 'white',
            boxShadow: '0 4px 16px rgba(59,130,246,0.4)',
            border: 'none',
          }}
          onMouseEnter={e => {
            (e.currentTarget as HTMLElement).style.boxShadow = '0 6px 24px rgba(59,130,246,0.55)';
          }}
          onMouseLeave={e => {
            (e.currentTarget as HTMLElement).style.boxShadow = '0 4px 16px rgba(59,130,246,0.4)';
          }}
        >
          <span className="material-symbols-outlined text-[18px]">arrow_back</span>
          Volver al inicio
        </button>

        {/* Bottom label */}
        <p
          className="mt-8 text-[10px] uppercase tracking-widest font-bold"
          style={{ fontFamily: "'Fira Code', monospace", color: 'rgba(255,255,255,0.15)' }}
        >
          METRI-K · Research Analytics
        </p>
      </div>
    </div>
  );
}
