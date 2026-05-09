import { useState, useEffect } from 'react';
import api from '../services/api';

export const useOwnerDashboard = () => {
  const [dashboard, setDashboard] = useState(null);
  const [myKosts, setMyKosts] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchDashboard = async () => {
    setLoading(true);
    try {
      const response = await api.get('/owner/dashboard');
      setDashboard(response.data);
    } catch (error) {
      console.error('Failed to fetch dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMyKosts = async () => {
    try {
      const response = await api.get('/my-kosts');
      setMyKosts(response.data.data || response.data);
    } catch (error) {
      console.error('Failed to fetch my kosts:', error);
    }
  };

  useEffect(() => {
    fetchDashboard();
    fetchMyKosts();
  }, []);

  return {
    dashboard,
    myKosts,
    loading,
    refetchDashboard: fetchDashboard,
    refetchMyKosts: fetchMyKosts
  };
};