import { useState, useEffect } from 'react';
import api from '../services/api';

export const useKosts = () => {
  const [kosts, setKosts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchKosts = async (params = {}) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get('/kosts', { params });
      setKosts(response.data.data || response.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch kosts');
    } finally {
      setLoading(false);
    }
  };

  const fetchNearbyKosts = async (latitude, longitude, radius = 10) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get('/search/nearby', {
        params: { latitude, longitude, radius }
      });
      setKosts(response.data.data || response.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch nearby kosts');
    } finally {
      setLoading(false);
    }
  };

  return {
    kosts,
    loading,
    error,
    fetchKosts,
    fetchNearbyKosts
  };
};

export const useKostDetail = (id) => {
  const [kost, setKost] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchKost = async () => {
    if (!id) return;

    setLoading(true);
    setError(null);
    try {
      const response = await api.get(`/kosts/${id}`);
      setKost(response.data.data || response.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch kost details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchKost();
  }, [id]);

  return {
    kost,
    loading,
    error,
    refetch: fetchKost
  };
};