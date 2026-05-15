import { create } from 'zustand';

interface CalculatorStore {
  expression: string;
  result: string;

  setExpression: (value: string) => void;
  setResult: (value: string) => void;
  reset: () => void;
}

export const useCalculatorStore = create<CalculatorStore>((set) => ({
  expression: '',
  result: '0',

  setExpression: (value) =>
    set({ expression: value }),

  setResult: (value) =>
    set({ result: value }),

  reset: () =>
    set({ expression: '', result: '0' }),
}));