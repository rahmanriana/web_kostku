# KostKu Web - React Frontend

Versi web dari aplikasi KostKu menggunakan React dengan backend Laravel yang sama.

## Fitur Utama

### Untuk Pencari Kost:
- **Home**: Menampilkan semua kost dengan filter kota dan tipe
- **Explore**: Kost terdekat menggunakan GPS browser (radius 10km)
- **Detail Kost**: Informasi lengkap kost dengan WhatsApp contact
- **Favorit**: Kost yang disimpan untuk kunjungan selanjutnya
- **Profile**: Informasi akun dan pengaturan

### Untuk Pemilik Kost:
- **Dashboard**: Statistik kost dan performa
- **Tambah Kost**: Form dengan drag & drop upload foto
- **Kelola Kost**: Edit dan hapus kost milik sendiri

## Platform-Specific Features

### GPS Browser Geolocation
- Fitur Explore menggunakan `navigator.geolocation` API
- Mendapatkan koordinat latitude/longitude pengguna
- Mengirim ke endpoint `/api/search/nearby` dengan radius 10km

### Drag & Drop Upload Foto
- Menggunakan `react-dropzone` untuk upload foto
- Preview foto sebelum upload
- Mendukung multiple file selection
- Fallback ke klik untuk memilih file

## Teknologi

- **Frontend**: React 19, React Router, Tailwind CSS
- **HTTP Client**: Axios dengan interceptors
- **Icons**: Lucide React
- **Notifications**: React Hot Toast
- **File Upload**: React Dropzone
- **Build Tool**: Vite

## API Integration

Terhubung ke backend Laravel dengan endpoint:
- Authentication: `/api/login`, `/api/register`, `/api/logout`
- Kosts: `/api/kosts`, `/api/kosts/{id}`
- Favorites: `/api/favorites`
- Nearby Search: `/api/search/nearby`
- Owner Dashboard: `/api/owner/dashboard`

## Cara Menjalankan

1. Install dependencies:
   ```bash
   npm install
   ```

2. Jalankan development server:
   ```bash
   npm run dev
   ```

3. Build untuk production:
   ```bash
   npm run build
   ```

4. Preview production build:
   ```bash
   npm run preview
   ```

## Environment

- Pastikan backend Laravel berjalan di `http://127.0.0.1:8000`
- CORS sudah dikonfigurasi untuk menerima request dari frontend
- Sanctum token authentication aktif

## Browser Support

- Modern browsers dengan ES6+ support
- Geolocation API untuk fitur Explore
- Drag & drop API untuk upload foto
- Responsive design untuk desktop dan tablet
