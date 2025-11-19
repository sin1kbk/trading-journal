export type TradeType = 'LONG' | 'SHORT';
export type TradeStatus = 'WIN' | 'LOSS' | 'BE' | 'OPEN';
export type ViewMode = 'DASHBOARD' | 'JOURNAL' | 'ANALYTICS';

export interface Trade {
  id: string;
  symbol: string;
  type: TradeType;
  entryPrice: number;
  exitPrice: number;
  quantity: number;
  entryDate: string;
  exitDate: string;
  status: TradeStatus;
  pnl: number;
  fee: number;
  setup: string; // e.g., "Breakout", "Reversal"
  mistakes: string[]; // e.g., "FOMO", "Early Exit"
  notes: string;
}

export interface DashboardMetrics {
  totalPnL: number;
  winRate: number;
  profitFactor: number;
  totalTrades: number;
  avgWin: number;
  avgLoss: number;
}

export interface CumulativeDataPoint {
  date: string;
  equity: number;
  pnl: number;
}

export interface MonthlyMetric {
  month: string; // YYYY-MM
  pnl: number;
  count: number;
}

export interface SymbolMetric {
  symbol: string;
  pnl: number;
  count: number;
  winRate: number;
}