import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building, Eye, Trash2, Plus } from 'lucide-react';
import { useOwnerDashboard } from '../hooks/useOwnerDashboard';
import KostCard from '../components/KostCard';
import { useFavorites } from '../hooks/useFavorites';

const OwnerDashboard = () => {
  const { dashboard, myKosts, loading } = useOwnerDashboard();
  const { toggleFavorite, isFavorite } = useFavorites();
  const navigate = useNavigate();
  const bannerImage = 'https://images.unsplash.com/photo-1460317442991-0ec209397118?auto=format&fit=crop&w=1600&q=80';

  const totalUploaded = myKosts.length;
  const totalFavorited = myKosts.reduce((sum, kost) => sum + (kost.favorites_count || 0), 0);

  const handleKostClick = (kostId) => {
    navigate(`/kost/${kostId}`);
  };

  const handleFavorite = async (kostId) => {
    await toggleFavorite(kostId);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="relative overflow-hidden rounded-2xl min-h-[220px]">
            <img
              src={bannerImage}
              alt="Hunian modern premium"
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-black/65 to-black/30" />
            <div className="relative z-10 p-6 md:p-8">
              <h1 className="text-3xl font-bold text-white mb-2">Dashboard Pemilik Kost</h1>
              <p className="text-gray-100">Kelola kost dan pantau performa properti Anda</p>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center">
              <Building className="w-8 h-8 text-primary-600 mr-3" />
              <div>
                <p className="text-sm font-medium text-gray-600">Total Kost diunggah</p>
                <p className="text-2xl font-bold text-gray-900">{dashboard?.total_kosts ?? totalUploaded}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center">
              <Eye className="w-8 h-8 text-blue-600 mr-3" />
              <div>
                <p className="text-sm font-medium text-gray-600">Kost Favorit Pengguna</p>
                <p className="text-2xl font-bold text-gray-900">{dashboard?.total_favorites ?? totalFavorited}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="mb-8">
          <button
            onClick={() => navigate('/add-kost')}
            className="btn-primary inline-flex items-center"
          >
            <Plus className="w-5 h-5 mr-2" />
            Tambah Kost Baru
          </button>
        </div>

        {/* My Kosts */}
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Kost Saya</h2>

          {myKosts.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {myKosts.map((kost) => (
                <div key={kost.id} className="relative">
                  <KostCard
                    kost={kost}
                    onFavorite={handleFavorite}
                    isFavorite={isFavorite(kost.id)}
                    onClick={() => handleKostClick(kost.id)}
                  />

                  {/* Owner Actions */}
                  <div className="absolute top-2 left-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        // Handle delete
                        if (window.confirm('Apakah Anda yakin ingin menghapus kost ini?')) {
                          // Delete kost logic
                        }
                      }}
                      className="p-2 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
                      title="Hapus Kost"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 bg-white rounded-lg shadow-sm">
              <Building className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">Belum ada kost</h3>
              <p className="text-gray-600 mb-6">Mulai tambahkan kost pertama Anda untuk mulai menyewakan.</p>
              <button
                onClick={() => navigate('/add-kost')}
                className="btn-primary"
              >
                Tambah Kost Pertama
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default OwnerDashboard;