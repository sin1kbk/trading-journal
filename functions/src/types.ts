export interface Trade {
  id: string;
  symbol: string;
  type: 'LONG' | 'SHORT';
  entryDate: string;
  exitDate: string;
  entryPrice: number;
  exitPrice: number;
  quantity: number;
  pnl: number;
  setup: string;
  mistakes: string[];
  notes?: string;
}
