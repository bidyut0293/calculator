import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001/api';

export const calculationApi = {
  createCalculation: async (expression: string) => {
    const response = await axios.post(`${API_BASE_URL}/calculations`, { expression });
    return response.data;
  },

  getCalculations: async () => {
    const response = await axios.get(`${API_BASE_URL}/calculations`);
    return response.data;
  },

  deleteCalculation: async (id: string) => {
    const response = await axios.delete(`${API_BASE_URL}/calculations/${id}`);
    return response.data;
  },
};

export const analyticsApi = {
  getAnalytics: async () => {
    const response = await axios.get(`${API_BASE_URL}/analytics`);
    return response.data;
  },
};