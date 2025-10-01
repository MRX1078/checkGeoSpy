import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, MapPin, Image as ImageIcon, MapPinned } from 'lucide-react';
import { apiService } from '../services/api';
import type { ImageMatch } from '../types/api';

type SearchMode = 'image' | 'coordinates' | 'address';

export default function SearchPage() {
  const [mode, setMode] = useState<SearchMode>('coordinates');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [results, setResults] = useState<ImageMatch[]>([]);
  const navigate = useNavigate();

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');

  const [address, setAddress] = useState('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      let searchResults: ImageMatch[] = [];

      if (mode === 'image') {
        if (!imagePreview) {
          setError('Пожалуйста, выберите изображение');
          return;
        }
        const base64Image = imagePreview.split(',')[1];
        const response = await apiService.searchByImage([
          {
            image_base64: base64Image,
            plot_dots: false,
            top_k: 10,
          },
        ]);
        searchResults = response[0]?.matches || [];
      } else if (mode === 'coordinates') {
        if (!latitude || !longitude) {
          setError('Пожалуйста, введите координаты');
          return;
        }
        const response = await apiService.searchByCoordinates([
          {
            latitude: parseFloat(latitude),
            longitude: parseFloat(longitude),
            plot_dots: false,
            top_k: 10,
          },
        ]);
        searchResults = response[0]?.matches || [];
      } else if (mode === 'address') {
        if (!address) {
          setError('Пожалуйста, введите адрес');
          return;
        }
        const response = await apiService.searchByAddress([
          {
            address,
            plot_dots: false,
            top_k: 10,
          },
        ]);
        searchResults = response[0]?.matches || [];
      }

      setResults(searchResults);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка поиска');
    } finally {
      setLoading(false);
    }
  };

  const getCurrentLocation = () => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLatitude(position.coords.latitude.toFixed(6));
          setLongitude(position.coords.longitude.toFixed(6));
        },
        (error) => {
          setError('Не удалось получить геолокацию: ' + error.message);
        }
      );
    }
  };

  const handleResultClick = (match: ImageMatch) => {
    navigate('/visualize', { state: { match } });
  };

  return (
    <div className="max-w-7xl mx-auto p-6">
      <div className="bg-white rounded-2xl shadow-lg p-8 mb-6">
        <div className="flex items-center gap-4 mb-8">
          <div className="bg-green-600 p-3 rounded-lg">
            <Search className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Поиск</h1>
            <p className="text-gray-600">Найдите изображения по местоположению, адресу или фото</p>
          </div>
        </div>

        <div className="flex gap-4 mb-8">
          <button
            onClick={() => setMode('coordinates')}
            className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-all ${
              mode === 'coordinates'
                ? 'bg-green-600 text-white shadow-lg'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            <MapPin className="w-5 h-5" />
            Координаты
          </button>
          <button
            onClick={() => setMode('address')}
            className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-all ${
              mode === 'address'
                ? 'bg-green-600 text-white shadow-lg'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            <MapPinned className="w-5 h-5" />
            Адрес
          </button>
          <button
            onClick={() => setMode('image')}
            className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-all ${
              mode === 'image'
                ? 'bg-green-600 text-white shadow-lg'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            <ImageIcon className="w-5 h-5" />
            Изображение
          </button>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-800">{error}</p>
          </div>
        )}

        <form onSubmit={handleSearch} className="space-y-6">
          {mode === 'image' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Поиск по изображению
              </label>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-green-400 transition-colors">
                {imagePreview ? (
                  <div className="space-y-4">
                    <img
                      src={imagePreview}
                      alt="Предпросмотр"
                      className="max-h-48 mx-auto rounded-lg shadow-md"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setImageFile(null);
                        setImagePreview(null);
                      }}
                      className="text-sm text-red-600 hover:text-red-700"
                    >
                      Удалить изображение
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <ImageIcon className="w-12 h-12 mx-auto text-gray-400" />
                    <div>
                      <label className="cursor-pointer">
                        <span className="text-green-600 hover:text-green-700 font-medium">
                          Нажмите, чтобы загрузить
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleFileChange}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {mode === 'coordinates' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Широта
                  </label>
                  <input
                    type="number"
                    step="any"
                    value={latitude}
                    onChange={(e) => setLatitude(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    placeholder="55.751244"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Долгота
                  </label>
                  <input
                    type="number"
                    step="any"
                    value={longitude}
                    onChange={(e) => setLongitude(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    placeholder="37.618423"
                    required
                  />
                </div>
              </div>
              <button
                type="button"
                onClick={getCurrentLocation}
                className="flex items-center gap-2 text-green-600 hover:text-green-700 font-medium"
              >
                <MapPin className="w-5 h-5" />
                Использовать текущее местоположение
              </button>
            </div>
          )}

          {mode === 'address' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Адрес
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                placeholder="ул. Ленина, 10, Москва, Россия"
                required
              />
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-green-600 text-white py-3 rounded-lg font-medium hover:bg-green-700 focus:ring-4 focus:ring-green-300 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            {loading ? 'Поиск...' : 'Найти'}
          </button>
        </form>
      </div>

      {results.length > 0 && (
        <div className="bg-white rounded-2xl shadow-lg p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            Результаты ({results.length})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {results.map((match, index) => (
              <div
                key={index}
                onClick={() => handleResultClick(match)}
                className="border border-gray-200 rounded-lg overflow-hidden hover:shadow-xl transition-all cursor-pointer group"
              >
                <div className="aspect-video bg-gray-100 overflow-hidden">
                  <img
                    src={`data:image/jpeg;base64,${match.image_base64}`}
                    alt={`Результат ${index + 1}`}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                  />
                </div>
                <div className="p-4">
                  <p className="text-sm text-gray-600 mb-2">
                    <span className="font-medium">Адрес:</span> {match.address || 'Нет данных'}
                  </p>
                  <p className="text-sm text-gray-600">
                    <span className="font-medium">Координаты:</span>{' '}
                    {match.latitude.toFixed(4)}, {match.longitude.toFixed(4)}
                  </p>
                  {match.confidence !== undefined && (
                    <p className="text-sm text-green-600 mt-2 font-medium">
                      Доверие: {(match.confidence * 100).toFixed(1)}%
                    </p>
                  )}
                  {match.distance_meters !== undefined && (
                    <p className="text-sm text-green-600 mt-2 font-medium">
                      Расстояние: {match.distance_meters.toFixed(0)}м
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {!loading && results.length === 0 && (
        <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
          <Search className="w-16 h-16 mx-auto text-gray-400 mb-4" />
          <p className="text-gray-600">Пока нет результатов. Попробуйте выполнить поиск выше.</p>
        </div>
      )}
    </div>
  );
}
