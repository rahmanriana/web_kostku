import { API_HOST } from '../services/api';

export const getCurrentLocation = () => {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation is not supported by this browser'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude
        });
      },
      (error) => {
        reject(error);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000 // 5 minutes
      }
    );
  });
};

export const formatPrice = (price) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0
  }).format(price);
};

export const getKostTypeLabel = (type) => {
  const labels = {
    putra: 'Putra',
    putri: 'Putri',
    campur: 'Campur'
  };
  return labels[type] || type;
};

export const API_BASE_URL = API_HOST;

export const getFullImageUrl = (path) => {
  if (!path) return null;

  const normalizedPath = String(path)
    .replace(/\\/g, '/')
    .replace(/^public\//, '')
    .replace(/^public\/storage\//, 'storage/');

  if (normalizedPath.startsWith('http://') || normalizedPath.startsWith('https://')) {
    return normalizedPath;
  }

  if (normalizedPath.startsWith('/')) {
    return `${API_BASE_URL}${normalizedPath}`;
  }

  return `${API_BASE_URL}/${normalizedPath}`;
};

export const getPrimaryPhoto = (kost) => {
  const rooms = kost?.rooms || [];
  const photos = rooms.flatMap((room) => room.photos || []);
  return photos.find((photo) => photo.is_primary) || photos[0] || null;
};

export const openWhatsApp = (phoneNumber, message = '') => {
  const cleanNumber = phoneNumber.replace(/\D/g, '');
  const url = `https://wa.me/${cleanNumber}${message ? `?text=${encodeURIComponent(message)}` : ''}`;
  window.open(url, '_blank');
};