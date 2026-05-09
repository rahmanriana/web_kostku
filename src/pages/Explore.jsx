import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Navigation, Loader } from 'lucide-react';
import KostCard from '../components/KostCard';
import { useKosts } from '../hooks/useKosts';
import { useFavorites } from '../hooks/useFavorites';
import { useAuth } from '../context/AuthContext';
import { getCurrentLocation } from '../utils/helpers';
import toast from 'react-hot-toast';

const Explore = () => {
  const [location, setLocation] = useState(null);
  const [gettingLocation, setGettingLocation] = useState(false);

  const { kosts, loading, error, fetchNearbyKosts } = useKosts();
  const { toggleFavorite, isFavorite } = useFavorites();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleGetLocation = async () => {
    setGettingLocation(true);
    try {
      const position = await getCurrentLocation();
      setLocation(position);
      await fetchNearbyKosts(position.latitude, position.longitude, 10);
      toast.success('Lokasi berhasil didapatkan!');
    } catch (error) {
      console.error('Error getting location:', error);
      toast.error('Gagal mendapatkan lokasi. Pastikan GPS aktif.');
    } finally {
      setGettingLocation(false);
    }
  };

  useEffect(() => {
    handleGetLocation();
  }, []);

  const handleKostClick = (kostId) => {
    navigate(`/kost/${kostId}`);
  };

  const handleFavorite = async (kostId) => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    await toggleFavorite(kostId);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="text-center">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Jelajahi Kost Terdekat
            </h1>
            <p className="text-gray-600 mb-6">
              Temukan kost dalam radius 10 km dari lokasi Anda
            </p>

            <button
              onClick={handleGetLocation}
              disabled={gettingLocation}
              className="btn-primary inline-flex items-center"
            >
              {gettingLocation ? (
                <Loader className="w-5 h-5 mr-2 animate-spin" />
              ) : (
                <Navigation className="w-5 h-5 mr-2" />
              )}
              {gettingLocation ? 'Mendapatkan Lokasi...' : 'Dapatkan Lokasi Saya'}
            </button>

            {location && (
              <div className="mt-4 flex items-center justify-center text-sm text-gray-600">
                <MapPin className="w-4 h-4 mr-1" />
                Lokasi: {location.latitude.toFixed(4)}, {location.longitude.toFixed(4)}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Kosts Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Mencari kost terdekat...</p>
          </div>
        ) : error ? (
          <div className="text-center py-12">
            <p className="text-red-600">{error}</p>
            <button
              onClick={handleGetLocation}
              className="mt-4 btn-secondary"
            >
              Coba Lagi
            </button>
          </div>
        ) : (
          <>
            {kosts.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {kosts.map((kost) => (
                  <KostCard
                    key={kost.id}
                    kost={kost}
                    onFavorite={handleFavorite}
                    isFavorite={isFavorite(kost.id)}
                    onClick={() => handleKostClick(kost.id)}
                  />
                ))}
              </div>
            ) : location ? (
              <div className="text-center py-12">
                <MapPin className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-600">Tidak ada kost ditemukan dalam radius 10 km.</p>
                <p className="text-sm text-gray-500 mt-2">
                  Coba pindah ke lokasi lain atau perluas pencarian.
                </p>
              </div>
            ) : (
              <div className="text-center py-12">
                <Navigation className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-600">Izinkan akses lokasi untuk melihat kost terdekat.</p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default Explore;