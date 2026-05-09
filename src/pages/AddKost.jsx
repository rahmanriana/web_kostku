import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDropzone } from 'react-dropzone';
import { Upload, X, MapPin } from 'lucide-react';
import api from '../services/api';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const AddKost = () => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    address: '',
    city: '',
    province: '',
    latitude: '',
    longitude: '',
    type: 'putra'
  });
  const [photos, setPhotos] = useState([]);
  const [facilities, setFacilities] = useState([]);
  const [selectedFacilities, setSelectedFacilities] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { isOwner } = useAuth();

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: {
      'image/jpeg': ['.jpeg', '.jpg'],
      'image/png': ['.png'],
      'image/webp': ['.webp']
    },
    multiple: true,
    maxSize: 10485760,
    onDrop: (acceptedFiles) => {
      const newPhotos = acceptedFiles.map(file => ({
        file,
        preview: URL.createObjectURL(file),
        id: Math.random().toString(36).substr(2, 9)
      }));
      setPhotos(prev => [...prev, ...newPhotos]);
    },
    onDropRejected: () => {
      toast.error('File tidak valid. Gunakan gambar JPG, PNG, atau WEBP di bawah 10MB.');
    }
  });

  const removePhoto = (photoId) => {
    setPhotos(prev => {
      const updated = prev.filter(photo => photo.id !== photoId);
      const removed = prev.find(photo => photo.id === photoId);
      if (removed) {
        URL.revokeObjectURL(removed.preview);
      }
      return updated;
    });
  };

  useEffect(() => {
    return () => {
      photos.forEach((photo) => URL.revokeObjectURL(photo.preview));
    };
  }, [photos]);

  useEffect(() => {
    const fetchFacilities = async () => {
      try {
        const response = await api.get('/facilities');
        setFacilities(response.data?.data || response.data || []);
      } catch (error) {
        console.error('Error fetching facilities:', error);
      }
    };

    fetchFacilities();
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleGetCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setFormData({
            ...formData,
            latitude: position.coords.latitude.toString(),
            longitude: position.coords.longitude.toString()
          });
          toast.success('Lokasi berhasil didapatkan!');
        },
        (error) => {
          console.error('Error getting location:', error);
          toast.error('Gagal mendapatkan lokasi');
        }
      );
    } else {
      toast.error('Geolocation tidak didukung oleh browser ini');
    }
  };

  const toggleFacility = (facilityId) => {
    setSelectedFacilities((prev) => (
      prev.includes(facilityId)
        ? prev.filter((id) => id !== facilityId)
        : [...prev, facilityId]
    ));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!isOwner) {
      toast.error('Hanya akun owner yang bisa menambahkan kost');
      return;
    }

    setLoading(true);

    try {
      const payload = {
        ...formData,
        latitude: formData.latitude ? Number(formData.latitude) : null,
        longitude: formData.longitude ? Number(formData.longitude) : null,
        facilities: selectedFacilities
      };

      // Create kost first
      const kostResponse = await api.post('/kosts', payload);
      const kostId = kostResponse.data?.data?.id || kostResponse.data?.id;

      if (!kostId) {
        throw new Error('ID kost tidak ditemukan dari response server');
      }

      // Upload photos if any
      if (photos.length > 0) {
        try {
          // Create a room first (required for some backend implementations)
          const roomResponse = await api.post(`/kosts/${kostId}/rooms`, {
            name: 'Kamar Utama',
            price: 500000,
            is_available: true,
            capacity: 2,
            description: 'Kamar utama kost'
          });
          const roomId = roomResponse.data?.data?.id || roomResponse.data?.id;

          if (!roomId) {
            throw new Error('ID room tidak ditemukan dari response server');
          }

          for (let index = 0; index < photos.length; index += 1) {
            const photo = photos[index];
            const photoFormData = new FormData();
            photoFormData.append('photo', photo.file);
            photoFormData.append('is_primary', index === 0 ? '1' : '0');

            await api.post(`/rooms/${roomId}/photos`, photoFormData);
          }
        } catch (photoError) {
          // Keep kost creation successful even if photo upload flow fails.
          console.error('Photo upload failed:', photoError);
          toast.error('Kost berhasil dibuat, tapi upload foto gagal. Coba upload ulang dari menu edit kost.');
        }
      }

      toast.success('Kost berhasil ditambahkan!');
      navigate('/dashboard');
    } catch (error) {
      console.error('Error creating kost:', error);
      const firstValidationError = error.response?.data?.errors
        ? Object.values(error.response.data.errors)[0]?.[0]
        : null;
      toast.error(firstValidationError || error.response?.data?.message || 'Gagal menambahkan kost');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Tambah Kost Baru</h1>
          <p className="text-gray-600">Isi informasi kost Anda dengan lengkap</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Basic Information */}
          <div className="bg-white shadow-sm rounded-lg p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Informasi Dasar</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nama Kost *
                </label>
                <input
                  type="text"
                  name="name"
                  required
                  value={formData.name}
                  onChange={handleChange}
                  className="input-field"
                  placeholder="Masukkan nama kost"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tipe Kost *
                </label>
                <select
                  name="type"
                  value={formData.type}
                  onChange={handleChange}
                  className="input-field"
                >
                  <option value="putra">Putra</option>
                  <option value="putri">Putri</option>
                  <option value="campur">Campur</option>
                </select>
              </div>
            </div>

            <div className="mt-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Deskripsi *
              </label>
              <textarea
                name="description"
                required
                value={formData.description}
                onChange={handleChange}
                rows={4}
                className="input-field"
                placeholder="Jelaskan fasilitas dan keunggulan kost Anda"
              />
            </div>
          </div>

          {/* Location Information */}
          <div className="bg-white shadow-sm rounded-lg p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Informasi Lokasi</h2>

            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Alamat Lengkap *
                </label>
                <input
                  type="text"
                  name="address"
                  required
                  value={formData.address}
                  onChange={handleChange}
                  className="input-field"
                  placeholder="Jl. Sudirman No. 123"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Kota *
                  </label>
                  <input
                    type="text"
                    name="city"
                    required
                    value={formData.city}
                    onChange={handleChange}
                    className="input-field"
                    placeholder="Bandung"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Provinsi *
                  </label>
                  <input
                    type="text"
                    name="province"
                    required
                    value={formData.province}
                    onChange={handleChange}
                    className="input-field"
                    placeholder="Jawa Barat"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Latitude
                  </label>
                  <input
                    type="number"
                    step="any"
                    name="latitude"
                    value={formData.latitude}
                    onChange={handleChange}
                    className="input-field"
                    placeholder="-6.9175"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Longitude
                  </label>
                  <input
                    type="number"
                    step="any"
                    name="longitude"
                    value={formData.longitude}
                    onChange={handleChange}
                    className="input-field"
                    placeholder="107.6191"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={handleGetCurrentLocation}
                className="btn-secondary inline-flex items-center"
              >
                <MapPin className="w-5 h-5 mr-2" />
                Gunakan Lokasi Saya Saat Ini
              </button>
            </div>
          </div>

          {/* Photo Upload */}
          <div className="bg-white shadow-sm rounded-lg p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Foto Kost</h2>

            <div
              {...getRootProps()}
              className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
                isDragActive
                  ? 'border-primary-500 bg-primary-50'
                  : 'border-gray-300 hover:border-primary-400'
              }`}
            >
              <input {...getInputProps()} />
              <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              {isDragActive ? (
                <p className="text-primary-600 font-medium">Jatuhkan foto di sini...</p>
              ) : (
                <div>
                  <p className="text-gray-600 font-medium mb-2">
                    Seret & jatuhkan foto kost di sini, atau klik untuk memilih
                  </p>
                  <p className="text-sm text-gray-500">
                    PNG, JPG, JPEG hingga 10MB per foto
                  </p>
                </div>
              )}
            </div>

            {/* Photo Preview */}
            {photos.length > 0 && (
              <div className="mt-6">
                <h3 className="text-sm font-medium text-gray-700 mb-3">
                  Foto yang akan diupload ({photos.length})
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {photos.map((photo) => (
                    <div key={photo.id} className="relative">
                      <img
                        src={photo.preview}
                        alt="Preview"
                        className="w-full h-24 object-cover rounded-lg"
                      />
                      <button
                        type="button"
                        onClick={() => removePhoto(photo.id)}
                        className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Facilities */}
          <div className="bg-white shadow-sm rounded-lg p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Fasilitas</h2>

            {facilities.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {facilities.map((facility) => (
                  <label
                    key={facility.id}
                    className="flex items-center gap-2 p-3 border border-gray-200 rounded-lg cursor-pointer hover:border-primary-400"
                  >
                    <input
                      type="checkbox"
                      checked={selectedFacilities.includes(facility.id)}
                      onChange={() => toggleFacility(facility.id)}
                      className="h-4 w-4"
                    />
                    <span className="text-sm text-gray-700">{facility.name}</span>
                  </label>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-500">Daftar fasilitas belum tersedia.</p>
            )}
          </div>

          {/* Submit Button */}
          <div className="flex justify-end space-x-4">
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="btn-secondary"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={loading}
              className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Menyimpan...' : 'Simpan Kost'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddKost;