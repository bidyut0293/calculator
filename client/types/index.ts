export interface Calculation {
  id: string;
  expression: string;
  result: string;
  operationType: string;
  notes?: string;
  isFavorite: boolean;
  createdAt: string;
}

export interface Analytics {
  totalCalculations: number;
  favorites: number;
}

export interface CalculatorState {
  expression: string;
  result: string;
}