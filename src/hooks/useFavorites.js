import { useState, useEffect } from 'react';
import api from '../services/api';

export const useFavorites = () => {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchFavorites = async () => {
    setLoading(true);
    try {
      const response = await api.get('/favorites');
      setFavorites(response.data.data || response.data);
    } catch (error) {
      console.error('Failed to fetch favorites:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleFavorite = async (kostId) => {
    try {
      await api.post('/favorites', { kost_id: kostId });
      await fetchFavorites(); // Refresh favorites
      return true;
    } catch (error) {
      console.error('Failed to toggle favorite:', error);
      return false;
    }
  };

  const removeFavorite = async (kostId) => {
    try {
      await api.delete(`/favorites/${kostId}`);
      await fetchFavorites(); // Refresh favorites
      return true;
    } catch (error) {
      console.error('Failed to remove favorite:', error);
      return false;
    }
  };

  useEffect(() => {
    fetchFavorites();
  }, []);

  return {
    favorites,
    loading,
    fetchFavorites,
    toggleFavorite,
    removeFavorite,
    isFavorite: (kostId) => favorites.some(fav => fav.kost_id === kostId)
  };
};