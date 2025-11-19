import React, { useState } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Cell } from 'recharts';
import { Trade, CumulativeDataPoint, DashboardMetrics } from '../types';
import { ArrowUpRight, ArrowDownRight, Activity, BrainCircuit } from 'lucide-react';
import { analyzeJournal } from '../services/geminiService';

interface DashboardProps {
  trades: Trade[];
  cumulativeData: CumulativeDataPoint[];
}

export const Dashboard: React.FC<DashboardProps> = ({ trades, cumulativeData }) => {
  const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const metrics: DashboardMetrics = React.useMemo(() => {
    const totalTrades = trades.length;
    const wins = trades.filter(t => t.pnl > 0);
    const losses = trades.filter(t => t.pnl <= 0);
    const totalPnL = trades.reduce((acc, t) => acc + t.pnl, 0);
    const winRate = totalTrades > 0 ? (wins.length / totalTrades) * 100 : 0;
    
    const totalWinAmt = wins.reduce((acc, t) => acc + t.pnl, 0);
    const totalLossAmt = Math.abs(losses.reduce((acc, t) => acc + t.pnl, 0));
    const profitFactor = totalLossAmt > 0 ? totalWinAmt / totalLossAmt : totalWinAmt > 0 ? 99.9 : 0;

    return {
      totalPnL,
      winRate,
      profitFactor,
      totalTrades,
      avgWin: wins.length ? totalWinAmt / wins.length : 0,
      avgLoss: losses.length ? totalLossAmt / losses.length : 0,
    };
  }, [trades]);

  const handleAIAnalysis = async () => {
    setIsAnalyzing(true);
    const result = await analyzeJournal(trades);
    setAiAnalysis(result);
    setIsAnalyzing(false);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard 
          title="純損益 (Net P&L)" 
          value={`$${metrics.totalPnL.toLocaleString()}`} 
          isCurrency 
          trend={metrics.totalPnL >= 0 ? 'up' : 'down'}
        />
        <MetricCard 
          title="勝率 (Win Rate)" 
          value={`${metrics.winRate.toFixed(1)}%`} 
          subValue={`${trades.filter(t => t.pnl > 0).length}W - ${trades.filter(t => t.pnl <= 0).length}L`}
        />
        <MetricCard 
          title="プロフィットファクター" 
          value={metrics.profitFactor.toFixed(2)} 
        />
        <MetricCard 
          title="トレード数" 
          value={metrics.totalTrades.toString()} 
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Equity Curve */}
        <div className="lg:col-span-2 bg-dark-800 rounded-xl border border-slate-700 p-6 shadow-sm">
          <h3 className="text-lg font-semibold mb-6 text-slate-200 flex items-center">
            <Activity className="mr-2 text-blue-500" size={20}/>
            資産推移 (Equity Curve)
          </h3>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={cumulativeData}>
                <defs>
                  <linearGradient id="colorEquity" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                <XAxis dataKey="date" stroke="#64748b" tick={{fontSize: 12}} tickFormatter={(val) => val.slice(5)} />
                <YAxis stroke="#64748b" tick={{fontSize: 12}} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', borderColor: '#475569', color: '#f1f5f9' }}
                  itemStyle={{ color: '#3b82f6' }}
                  formatter={(value: number) => [`$${value.toLocaleString()}`, 'Equity']}
                />
                <Area type="monotone" dataKey="equity" stroke="#3b82f6" strokeWidth={2} fillOpacity={1} fill="url(#colorEquity)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* AI Insights Panel */}
        <div className="bg-dark-800 rounded-xl border border-slate-700 p-6 shadow-sm flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-slate-200 flex items-center">
              <BrainCircuit className="mr-2 text-purple-500" size={20} />
              AI コーチ
            </h3>
            <button 
              onClick={handleAIAnalysis}
              disabled={isAnalyzing}
              className="text-xs bg-purple-600 hover:bg-purple-500 text-white px-3 py-1 rounded-full transition-colors disabled:opacity-50"
            >
              {isAnalyzing ? '分析中...' : '日誌を分析'}
            </button>
          </div>
          
          <div className="flex-1 bg-dark-900/50 rounded-lg p-4 overflow-y-auto text-sm text-slate-300 leading-relaxed whitespace-pre-line border border-slate-800">
            {aiAnalysis ? (
              aiAnalysis
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-slate-500">
                <p className="text-center mb-2">最近のトレード履歴から<br/>あなたの強みと弱みを分析します。</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const MetricCard = ({ title, value, subValue, isCurrency, trend }: any) => (
  <div className="bg-dark-800 rounded-xl border border-slate-700 p-6 shadow-sm">
    <p className="text-slate-400 text-sm font-medium mb-2">{title}</p>
    <div className="flex items-end justify-between">
      <div>
        <h3 className={`text-2xl font-bold ${
          trend === 'up' ? 'text-emerald-400' : trend === 'down' ? 'text-rose-400' : 'text-white'
        }`}>
          {value}
        </h3>
        {subValue && <p className="text-xs text-slate-500 mt-1">{subValue}</p>}
      </div>
      {trend && (
        <div className={`p-2 rounded-full ${trend === 'up' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'}`}>
          {trend === 'up' ? <ArrowUpRight size={20} /> : <ArrowDownRight size={20} />}
        </div>
      )}
    </div>
  </div>
);