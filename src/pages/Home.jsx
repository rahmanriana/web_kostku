import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, MapPin, Filter } from 'lucide-react';
import KostCard from '../components/KostCard';
import { useKosts } from '../hooks/useKosts';
import { useFavorites } from '../hooks/useFavorites';
import { useAuth } from '../context/AuthContext';

const Home = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('');

  const { kosts, loading, error, fetchKosts } = useKosts();
  const { toggleFavorite, isFavorite } = useFavorites();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  // Filter kosts based on search term
  const filteredKosts = kosts.filter((kost) => {
    const matchesSearch = kost.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         kost.city.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         kost.address.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  useEffect(() => {
    fetchKosts({
      type: selectedType || undefined
    });
  }, [selectedType]);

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

  const kostTypes = [
    { value: '', label: 'Semua Tipe' },
    { value: 'putra', label: 'Putra' },
    { value: 'putri', label: 'Putri' },
    { value: 'campur', label: 'Campur' }
  ];

  const heroImage = 'https://images.unsplash.com/photo-1494526585095-c41746248156?auto=format&fit=crop&w=1600&q=80';

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        <div className="relative overflow-hidden rounded-2xl min-h-[280px]">
          <img
            src={heroImage}
            alt="Kompleks apartemen modern"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/65 to-black/25" />

          <div className="relative z-10 px-6 md:px-10 py-10 md:py-14 text-white">
            <h1 className="text-3xl md:text-4xl font-bold mb-3">
              Temukan Kost Impian Anda
            </h1>
            <p className="text-base md:text-lg text-gray-100 mb-6 max-w-2xl">
              Pilih hunian terbaik dengan lokasi strategis dan fasilitas lengkap.
            </p>

            {/* Search Bar */}
            <div className="max-w-2xl">
              <div className="bg-white rounded-lg shadow-lg p-2">
                <div className="flex items-center">
                  <Search className="w-5 h-5 text-gray-400 ml-3" />
                  <input
                    type="text"
                    placeholder="Cari kost..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="flex-1 px-4 py-3 text-gray-900 placeholder-gray-500 focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-wrap gap-4 mb-6">
          <div className="flex items-center">
            <Filter className="w-5 h-5 text-gray-500 mr-2" />
            <span className="text-sm font-medium text-gray-700">Filter:</span>
          </div>

          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          >
            {kostTypes.map((type) => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </select>
        </div>

        {/* Kosts Grid */}
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Memuat kost...</p>
          </div>
        ) : error ? (
          <div className="text-center py-12">
            <p className="text-red-600">{error}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredKosts.map((kost) => (
              <KostCard
                key={kost.id}
                kost={kost}
                onFavorite={handleFavorite}
                isFavorite={isFavorite(kost.id)}
                onClick={() => handleKostClick(kost.id)}
              />
            ))}
          </div>
        )}

        {!loading && filteredKosts.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-600">
              {searchTerm ? `Tidak ada kost yang cocok dengan "${searchTerm}".` : 'Tidak ada kost ditemukan.'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Home;