'use client';

import { useState } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';

const buttons = [
  '7', '8', '9', '/',
  '4', '5', '6', '*',
  '1', '2', '3', '-',
  '0', '.', '=', '+'
];

export default function CalculatorCard() {
  const [expression, setExpression] = useState('');
  const [result, setResult] = useState('0');

  const handleClick = async (value: string) => {
    if (value === '=') {
      try {
        const response = await axios.post(
          'http://localhost:5001/api/calculations',
          {
            expression
          }
        );

        setResult(response.data.result);
      } catch (error) {
        setResult('Error');
      }
      return;
    }

    setExpression((prev) => prev + value);
  };

  const handleClear = () => {
    setExpression('');
    setResult('0');
  };

  return (
    <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-6 shadow-2xl">
      <div className="mb-6">
        <p className="text-gray-400 text-lg min-h-[1.75rem]">
          {expression || '0'}
        </p>

        <h1 className="text-5xl font-bold mt-2">
          {result}
        </h1>
      </div>

      <div className="grid grid-cols-4 gap-4 mb-4">
        {buttons.map((btn) => (
          <motion.button
            whileTap={{ scale: 0.9 }}
            key={btn}
            onClick={() => handleClick(btn)}
            className="h-16 rounded-2xl bg-gradient-to-br from-purple-600 to-blue-500 text-white text-xl font-semibold"
          >
            {btn}
          </motion.button>
        ))}
      </div>

      <motion.button
        whileTap={{ scale: 0.9 }}
        onClick={handleClear}
        className="w-full h-16 rounded-2xl bg-red-500/80 text-white text-xl font-semibold"
      >
        Clear
      </motion.button>
    </div>
  );
}