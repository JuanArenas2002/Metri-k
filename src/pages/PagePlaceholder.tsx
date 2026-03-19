import { useLocation } from 'react-router-dom';

interface PagePlaceholderProps {
  title: string;
  description?: string;
}

export default function PagePlaceholder({ title, description }: PagePlaceholderProps) {
  const location = useLocation();

  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-200px)] text-center">
      <div className="mb-8">
        <span className="material-symbols-outlined text-7xl text-blue-300">schedule</span>
      </div>
      <h1 className="text-3xl font-bold text-gray-800 mb-2">{title}</h1>
      {description && <p className="text-gray-600 text-lg mb-4 max-w-md">{description}</p>}
      <p className="text-sm text-gray-500">Ruta actual: <span className="font-mono">{location.pathname}</span></p>
      <div className="mt-8 p-6 bg-blue-50 rounded-lg border border-blue-200">
        <p className="text-gray-700">Esta página está en desarrollo</p>
      </div>
    </div>
  );
}
