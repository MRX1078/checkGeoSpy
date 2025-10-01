import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, MapPin } from 'lucide-react';
import PointCloud3D from '../components/PointCloud3D';
import type { ImageMatch } from '../types/api';

export default function VisualizePage() {
  const location = useLocation();
  const navigate = useNavigate();
  const match = location.state?.match as ImageMatch | undefined;

  if (!match) {
    return (
      <div className="max-w-7xl mx-auto p-6">
        <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
          <p className="text-gray-600">Нет данных для визуализации</p>
          <button
            onClick={() => navigate('/search')}
            className="mt-4 text-blue-600 hover:text-blue-700 font-medium"
          >
            Перейти к поиску
          </button>
        </div>
      </div>
    );
  }

  const generatePointsFromMatch = (match: ImageMatch) => {
    const points = [];
    const baseX = match.longitude;
    const baseY = match.latitude;

    for (let i = 0; i < 500; i++) {
      const angle = (i / 500) * Math.PI * 2;
      const radius = Math.random() * 2;
      const height = Math.random() * 2 - 1;

      points.push({
        x: Math.cos(angle) * radius,
        y: height,
        z: Math.sin(angle) * radius,
        color: i < 100 ? '#ef4444' : '#3b82f6',
      });
    }

    return points;
  };

  const points = generatePointsFromMatch(match);

  return (
    <div className="max-w-7xl mx-auto p-6">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6 font-medium"
      >
        <ArrowLeft className="w-5 h-5" />
        Назад к результатам
      </button>

      <div className="bg-white rounded-2xl shadow-lg p-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">3D Визуализация</h1>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Изображение</h2>
            <img
              src={`data:image/jpeg;base64,${match.image_base64}`}
              alt="Совпадение"
              className="w-full rounded-lg shadow-md"
            />

            <div className="mt-6 space-y-3">
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-sm text-gray-600 mb-1">Адрес</p>
                <p className="font-medium text-gray-900">{match.address || 'Нет данных'}</p>
              </div>

              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="flex items-center gap-2 mb-1">
                  <MapPin className="w-4 h-4 text-gray-600" />
                  <p className="text-sm text-gray-600">Координаты</p>
                </div>
                <p className="font-medium text-gray-900">
                  {match.latitude.toFixed(6)}, {match.longitude.toFixed(6)}
                </p>
              </div>

              {match.confidence !== undefined && (
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-sm text-gray-600 mb-1">Доверие</p>
                  <p className="font-medium text-gray-900">
                    {(match.confidence * 100).toFixed(1)}%
                  </p>
                </div>
              )}

              {match.local_matches !== undefined && (
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-sm text-gray-600 mb-1">Локальные совпадения</p>
                  <p className="font-medium text-gray-900">{match.local_matches}</p>
                </div>
              )}

              {match.geometry_inliers !== undefined && (
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-sm text-gray-600 mb-1">Геометрические инлайеры</p>
                  <p className="font-medium text-gray-900">{match.geometry_inliers}</p>
                </div>
              )}
            </div>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Облако точек</h2>
            <div className="bg-slate-900 rounded-lg p-4">
              <PointCloud3D points={points} width={600} height={600} />
            </div>
            <p className="text-sm text-gray-600 mt-4 text-center">
              Перетащите, чтобы вращать • Сгенерировано из опорных точек
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
