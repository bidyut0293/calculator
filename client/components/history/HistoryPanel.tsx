'use client';

import { useEffect, useState } from 'react';
import axios from 'axios';

interface Calculation {
  id: string;
  expression: string;
  result: string;
  operationType: string;
  isFavorite: boolean;
  createdAt: string;
}

export default function HistoryPanel() {
  const [history, setHistory] = useState<Calculation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const response = await axios.get(
        'http://localhost:5001/api/calculations'
      );
      setHistory(response.data);
    } catch (error) {
      console.error('Error fetching history:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await axios.delete(`http://localhost:5001/api/calculations/${id}`);
      setHistory(history.filter(item => item.id !== id));
    } catch (error) {
      console.error('Error deleting calculation:', error);
    }
  };

  if (loading) {
    return (
      <div className="bg-white/5 rounded-3xl p-6 border border-white/10 h-full flex items-center justify-center">
        <p className="text-gray-400">Loading history...</p>
      </div>
    );
  }

  return (
    <div className="bg-white/5 rounded-3xl p-6 border border-white/10 h-full">
      <h2 className="text-2xl font-bold mb-6">
        History
      </h2>

      <div className="space-y-4 max-h-[600px] overflow-y-auto">
        {history.length === 0 ? (
          <p className="text-gray-400 text-center py-8">No calculations yet</p>
        ) : (
          history.map((item) => (
            <div
              key={item.id}
              className="bg-white/5 p-4 rounded-2xl flex justify-between items-center group"
            >
              <div>
                <p className="text-lg font-medium">
                  {item.expression}
                </p>
                <h3 className="text-2xl font-bold text-purple-400">
                  {item.result}
                </h3>
              </div>
              <button
                onClick={() => handleDelete(item.id)}
                className="opacity-0 group-hover:opacity-100 transition-opacity px-3 py-1 bg-red-500/80 rounded-lg text-sm"
              >
                Delete
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}