import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MapPin, Heart, MessageCircle, Wifi, X } from 'lucide-react';
import { useKostDetail } from '../hooks/useKosts';
import { useFavorites } from '../hooks/useFavorites';
import { useAuth } from '../context/AuthContext';
import { getKostTypeLabel, openWhatsApp, formatPrice, getPrimaryPhoto, getFullImageUrl } from '../utils/helpers';
import toast from 'react-hot-toast';

class KostErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    console.error('Error in KostDetail:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-center">
            <p className="text-red-600 mb-4">Terjadi kesalahan saat menampilkan detail kost.</p>
            <pre className="text-xs text-left max-w-xl mx-auto whitespace-pre-wrap">{String(this.state.error)}</pre>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

const KostDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { kost, loading, error } = useKostDetail(id);
  const { toggleFavorite, isFavorite } = useFavorites();
  const { isAuthenticated } = useAuth();

  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxImage, setLightboxImage] = useState(null);

  const handleFavorite = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (!kost) return;
    const success = await toggleFavorite(kost.id);
    if (success) {
      toast.success(isFavorite(kost.id) ? 'Dihapus dari favorit' : 'Ditambahkan ke favorit');
    }
  };

  const handleContactOwner = () => {
    if (!kost?.owner?.whatsapp_number) {
      toast.error('Nomor WhatsApp pemilik tidak tersedia');
      return;
    }

    const message = `Halo ${kost.owner.name}, saya tertarik dengan kost ${kost.name}. Bisakah saya mendapatkan informasi lebih lanjut?`;
    openWhatsApp(kost.owner.whatsapp_number, message);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (error || !kost) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error || 'Kost tidak ditemukan'}</p>
          <button
            onClick={() => navigate('/')}
            className="btn-primary"
          >
            Kembali ke Home
          </button>
        </div>
      </div>
    );
  }

  const mainPhoto = getPrimaryPhoto(kost);
  const mainPhotoUrl = getFullImageUrl(mainPhoto?.photo_url || mainPhoto?.image || kost.photo);
  const facilities = kost.facilities || [];
  const rooms = kost.rooms || [];

  return (
    <KostErrorBoundary>
      <div className="min-h-screen bg-gray-50">
        {/* Photo Gallery */}
        <div className="relative h-96 bg-gray-200">
          {mainPhotoUrl ? (
            <img
              src={mainPhotoUrl}
              alt={kost.name}
              className="w-full h-full object-contain object-center bg-black/5 cursor-pointer"
              onClick={() => { setLightboxImage(mainPhotoUrl); setLightboxOpen(true); }}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <div className="text-gray-400 text-lg">Tidak ada foto</div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="absolute top-4 right-4 flex space-x-2">
            <button
              onClick={handleFavorite}
              className="p-3 bg-white rounded-full shadow-lg hover:shadow-xl transition-shadow"
            >
              <Heart
                className={`w-6 h-6 ${isFavorite(kost.id) ? 'fill-red-500 text-red-500' : 'text-gray-600'}`}
              />
            </button>
          </div>
        </div>

        {/* Lightbox Modal */}
        {lightboxOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75"
            onClick={() => setLightboxOpen(false)}
          >
            <button
              className="absolute top-6 right-6 p-2 bg-white rounded-full shadow-md z-50"
              onClick={() => setLightboxOpen(false)}
              aria-label="Tutup"
            >
              <X className="w-5 h-5 text-gray-800" />
            </button>

            <img
              src={lightboxImage}
              alt={kost.name}
              className="max-w-[95%] max-h-[95%] object-contain z-40"
              onClick={(e) => e.stopPropagation()}
            />
          </div>
        )}

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2">
              {/* Header */}
              <div className="mb-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">{kost.name}</h1>
                    <div className="flex items-center text-gray-600 mb-2">
                      <MapPin className="w-5 h-5 mr-2" />
                      {kost.address}, {kost.city}, {kost.province}
                    </div>
                    <div className="flex items-center space-x-4">
                      <span className={`px-3 py-1 text-sm font-medium rounded-full ${
                        kost.type === 'putra' ? 'bg-blue-100 text-blue-800' :
                        kost.type === 'putri' ? 'bg-pink-100 text-pink-800' :
                        'bg-purple-100 text-purple-800'
                      }`}>
                        Kost {getKostTypeLabel(kost.type)}
                      </span>
                      <div className="flex items-center text-sm text-gray-600">
                        <Heart className="w-4 h-4 mr-1" />
                        {kost.favorites_count} favorit
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Description */}
              <div className="mb-8">
                <h2 className="text-xl font-semibold text-gray-900 mb-3">Deskripsi</h2>
                <p className="text-gray-700 leading-relaxed">{kost.description}</p>
              </div>

              {/* Facilities */}
              {facilities.length > 0 && (
                <div className="mb-8">
                  <h2 className="text-xl font-semibold text-gray-900 mb-3">Fasilitas</h2>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {facilities.map((facility) => (
                      <div key={facility.id} className="flex items-center p-3 bg-gray-50 rounded-lg">
                        <div className="w-8 h-8 bg-primary-100 rounded-lg flex items-center justify-center mr-3">
                          <Wifi className="w-4 h-4 text-primary-600" />
                        </div>
                        <span className="text-sm font-medium text-gray-900">{facility.name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Rooms */}
              {rooms.length > 0 && (
                <div className="mb-8">
                  <h2 className="text-xl font-semibold text-gray-900 mb-3">Kamar Tersedia</h2>
                  <div className="space-y-4">
                    {rooms.map((room) => (
                      <div key={room.id} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex justify-between items-start mb-3">
                          <div>
                            <h3 className="font-semibold text-gray-900">{room.name}</h3>
                            <p className="text-sm text-gray-600">{room.description}</p>
                          </div>
                          <div className="text-right">
                            <div className="text-lg font-bold text-primary-600">
                              {formatPrice(room.price)}
                            </div>
                            <div className="text-sm text-gray-500">per bulan</div>
                          </div>
                        </div>

                        <div className="flex items-center justify-between text-sm text-gray-600">
                          <div className="flex items-center space-x-4">
                            <span>Kapasitas: {room.capacity} orang</span>
                            {room.size && <span>Luas: {room.size} m²</span>}
                          </div>
                          <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                            room.is_available ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                          }`}>
                            {room.is_available ? 'Tersedia' : 'Tidak Tersedia'}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Sidebar */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 sticky top-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Hubungi Pemilik</h3>

                {kost.owner && (
                  <div className="mb-6">
                    <div className="flex items-center mb-3">
                      <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center mr-3">
                        <span className="text-primary-600 font-semibold">
                          {kost.owner.name.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{kost.owner.name}</p>
                        <p className="text-sm text-gray-600">Pemilik Kost</p>
                      </div>
                    </div>
                  </div>
                )}

                <button
                  onClick={handleContactOwner}
                  className="w-full btn-primary inline-flex items-center justify-center mb-3"
                >
                  <MessageCircle className="w-5 h-5 mr-2" />
                  Hubungi via WhatsApp
                </button>

                <p className="text-xs text-gray-500 text-center">
                  Klik untuk membuka WhatsApp dan mulai percakapan
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </KostErrorBoundary>
  );
};

export default KostDetail;
