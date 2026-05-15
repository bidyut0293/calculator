'use client';

import { useEffect, useState } from 'react';
import axios from 'axios';

interface Analytics {
  totalCalculations: number;
  favorites: number;
}

export default function AnalyticsCards() {
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const response = await axios.get(
        'http://localhost:5001/api/analytics'
      );
      setAnalytics(response.data);
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="bg-white/5 rounded-3xl p-6 border border-white/10 flex items-center justify-center h-40">
          <p className="text-gray-400">Loading...</p>
        </div>
        <div className="bg-white/5 rounded-3xl p-6 border border-white/10 flex items-center justify-center h-40">
          <p className="text-gray-400">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white/5 rounded-3xl p-6 border border-white/10">
        <p className="text-gray-400">
          Total Calculations
        </p>

        <h2 className="text-5xl font-bold mt-4 text-purple-400">
          {analytics?.totalCalculations || 0}
        </h2>
      </div>

      <div className="bg-white/5 rounded-3xl p-6 border border-white/10">
        <p className="text-gray-400">
          Favorites
        </p>

        <h2 className="text-5xl font-bold mt-4 text-blue-400">
          {analytics?.favorites || 0}
        </h2>
      </div>
    </div>
  );
}