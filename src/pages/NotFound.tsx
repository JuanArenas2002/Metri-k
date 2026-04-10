import { useNavigate } from 'react-router-dom';

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="text-center">
        <h1 className="text-6xl font-bold text-blue-600 mb-4">404</h1>
        <h2 className="text-3xl font-semibold text-gray-800 mb-4">Página No Encontrada</h2>
        <p className="text-gray-600 text-lg mb-8 max-w-md">
          La página que buscas no existe. Parece que te perdiste en el camino.
        </p>
        <button
          onClick={() => navigate('/')}
          className="px-8 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors"
        >
          Volver a la Página Principal
        </button>
      </div>
    </div>
  );
}
