import { useNavigate } from 'react-router-dom';
import KostCard from '../components/KostCard';
import { useFavorites } from '../hooks/useFavorites';
import { useAuth } from '../context/AuthContext';

const Favorites = () => {
  const { favorites, loading, removeFavorite } = useFavorites();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleKostClick = (kostId) => {
    navigate(`/kost/${kostId}`);
  };

  const handleRemoveFavorite = async (kostId) => {
    await removeFavorite(kostId);
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Favorit Kost</h2>
          <p className="text-gray-600 mb-6">Silakan login untuk melihat kost favorit Anda.</p>
          <button
            onClick={() => navigate('/login')}
            className="btn-primary"
          >
            Masuk
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Kost Favorit Saya</h1>
          <p className="text-gray-600">Kost yang Anda simpan untuk kunjungan selanjutnya</p>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Memuat favorit...</p>
          </div>
        ) : favorites.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {favorites.map((favorite) => {
              const kost = favorite.kost || favorite;
              return (
                <KostCard
                  key={kost.id}
                  kost={kost}
                  onFavorite={handleRemoveFavorite}
                  isFavorite={true}
                  onClick={() => handleKostClick(kost.id)}
                />
              );
            })}
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">Belum ada kost favorit</h3>
            <p className="text-gray-600 mb-6">Jelajahi kost dan tambahkan ke favorit untuk kunjungan selanjutnya.</p>
            <button
              onClick={() => navigate('/')}
              className="btn-primary"
            >
              Jelajahi Kost
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Favorites;