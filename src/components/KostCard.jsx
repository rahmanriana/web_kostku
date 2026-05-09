import { Heart, MapPin, Users } from 'lucide-react';
import { getPrimaryPhoto, getFullImageUrl, formatPrice } from '../utils/helpers';

const KostCard = ({ kost, onFavorite, isFavorite, onClick }) => {
  const primaryPhoto = getPrimaryPhoto(kost);
  const imageUrl = getFullImageUrl(primaryPhoto?.photo_url || primaryPhoto?.image || kost.photo);

  return (
    <div
      className="card cursor-pointer hover:shadow-md transition-shadow"
      onClick={onClick}
    >
      <div className="relative">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={kost.name}
            className="w-full h-48 object-cover rounded-t-lg"
          />
        ) : (
          <div className="w-full h-48 bg-gray-100 rounded-t-lg flex items-center justify-center text-gray-400 text-sm">
            Foto belum tersedia
          </div>
        )}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onFavorite(kost.id);
          }}
          className="absolute top-3 right-3 p-2 bg-white rounded-full shadow-sm hover:shadow-md transition-shadow"
        >
          <Heart
            className={`w-5 h-5 ${isFavorite ? 'fill-red-500 text-red-500' : 'text-gray-400'}`}
          />
        </button>
      </div>

      <div className="p-4">
        <div className="flex items-start justify-between mb-2">
          <h3 className="font-semibold text-lg text-gray-900">{kost.name}</h3>
          <span className={`px-2 py-1 text-xs font-medium rounded-full ${
            kost.type === 'putra' ? 'bg-blue-100 text-blue-800' :
            kost.type === 'putri' ? 'bg-pink-100 text-pink-800' :
            'bg-purple-100 text-purple-800'
          }`}>
            {kost.type}
          </span>
        </div>

        <div className="flex items-center text-gray-600 text-sm mb-2">
          <MapPin className="w-4 h-4 mr-1" />
          {kost.city}, {kost.province}
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center text-gray-600 text-sm">
            <Users className="w-4 h-4 mr-1" />
            {kost.favorites_count ?? kost.favorites?.length ?? 0} favorit
          </div>
          <div className="text-right">
            <div className="font-semibold text-primary-600">
              {kost.rooms?.[0]?.price ? formatPrice(kost.rooms[0].price) : 'Rp N/A'}
            </div>
            <div className="text-xs text-gray-500">per bulan</div>
          </div>
        </div>

        {kost.facilities && kost.facilities.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1">
            {kost.facilities.slice(0, 3).map((facility) => (
              <span
                key={facility.id}
                className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full"
              >
                {facility.name}
              </span>
            ))}
            {kost.facilities.length > 3 && (
              <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">
                +{kost.facilities.length - 3}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default KostCard;