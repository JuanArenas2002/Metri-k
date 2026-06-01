import { useLocation } from 'react-router-dom';
import { Card, Badge } from '@juanarenas31/metrik-ui';

interface PagePlaceholderProps {
  title: string;
  description?: string;
}

export default function PagePlaceholder({ title, description }: PagePlaceholderProps) {
  const location = useLocation();

  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-140px)]">
      <Card className="relative w-full max-w-lg mx-auto p-10 md:p-14 text-center overflow-hidden">
        <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-primary to-primary-hover" />

        <div className="w-16 h-16 rounded-2xl mx-auto mb-6 flex items-center justify-center bg-primary-soft text-primary">
          <span className="material-symbols-outlined text-[32px]">construction</span>
        </div>

        <h1 className="text-2xl font-bold text-fg mb-2">{title}</h1>

        {description && <p className="text-sm text-fg-muted mb-5 leading-relaxed">{description}</p>}

        <div className="flex justify-center mb-6">
          <Badge tone="warning" dot>
            En desarrollo
          </Badge>
        </div>

        <div className="px-4 py-2.5 rounded-xl bg-surface-muted border border-border">
          <p className="text-[11px] text-fg-muted">
            Ruta: <span className="font-semibold font-mono text-primary">{location.pathname}</span>
          </p>
        </div>
      </Card>
    </div>
  );
}
