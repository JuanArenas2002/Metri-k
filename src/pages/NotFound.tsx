import { useNavigate } from 'react-router-dom';
import { Button, Card } from '@juanarenas31/metrik-ui';

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-bg px-4">
      <Card className="relative w-full max-w-md p-10 md:p-14 text-center animate-fade-in">
        <div className="text-8xl font-extrabold leading-none mb-2 bg-gradient-to-br from-primary to-primary-hover bg-clip-text text-transparent tabular-nums">
          404
        </div>

        <h2 className="text-xl font-bold text-fg mb-3">Página no encontrada</h2>

        <p className="text-sm text-fg-muted mb-8 leading-relaxed">
          La ruta que buscas no existe o fue movida. Vuelve al inicio para continuar.
        </p>

        <Button
          variant="primary"
          onClick={() => navigate('/')}
          leftIcon={<span className="material-symbols-outlined text-[18px]">arrow_back</span>}
        >
          Volver al inicio
        </Button>

        <p className="mt-8 text-[10px] uppercase tracking-widest font-bold text-fg-subtle">
          METRI-K · Research Analytics
        </p>
      </Card>
    </div>
  );
}
