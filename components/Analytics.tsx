import React, { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie, Legend } from 'recharts';
import { Trade, MonthlyMetric, SymbolMetric } from '../types';
import { Trophy, TrendingDown, AlertTriangle, BarChart2 } from 'lucide-react';

interface AnalyticsProps {
  trades: Trade[];
}

export const Analytics: React.FC<AnalyticsProps> = ({ trades }) => {
  
  // Calculate Statistics
  const stats = useMemo(() => {
    const sortedTrades = [...trades].sort((a, b) => new Date(a.exitDate).getTime() - new Date(b.exitDate).getTime());
    
    // Daily PnL for Sharpe Ratio
    const dailyPnL: Record<string, number> = {};
    sortedTrades.forEach(t => {
        dailyPnL[t.exitDate] = (dailyPnL[t.exitDate] || 0) + t.pnl;
    });
    const dailyValues = Object.values(dailyPnL);
    const avgDailyPnL = dailyValues.reduce((a, b) => a + b, 0) / dailyValues.length || 0;
    const stdDev = Math.sqrt(dailyValues.map(x => Math.pow(x - avgDailyPnL, 2)).reduce((a, b) => a + b, 0) / dailyValues.length) || 1;
    // Annualized Sharpe (Assuming 252 trading days)
    const sharpeRatio = (avgDailyPnL / stdDev) * Math.sqrt(252);

    // Max Drawdown
    let peak = -Infinity;
    let maxDD = 0;
    let runningTotal = 0;
    sortedTrades.forEach(t => {
        runningTotal += t.pnl;
        if (runningTotal > peak) peak = runningTotal;
        const dd = peak - runningTotal;
        if (dd > maxDD) maxDD = dd;
    });

    // Best/Worst Day
    const bestDay = Math.max(...dailyValues, 0);
    const worstDay = Math.min(...dailyValues, 0);

    return {
        sharpeRatio: sharpeRatio.toFixed(2),
        maxDrawdown: maxDD,
        bestDay,
        worstDay,
        avgDailyPnL
    };
  }, [trades]);

  // Monthly Metrics
  const monthlyData: MonthlyMetric[] = useMemo(() => {
    const grouped: Record<string, MonthlyMetric> = {};
    trades.forEach(t => {
        const month = t.exitDate.substring(0, 7); // YYYY-MM
        if (!grouped[month]) {
            grouped[month] = { month, pnl: 0, count: 0 };
        }
        grouped[month].pnl += t.pnl;
        grouped[month].count += 1;
    });
    return Object.values(grouped).sort((a, b) => a.month.localeCompare(b.month));
  }, [trades]);

  // Symbol Metrics
  const symbolData: SymbolMetric[] = useMemo(() => {
    const grouped: Record<string, { pnl: number; count: number; wins: number }> = {};
    trades.forEach(t => {
        if (!grouped[t.symbol]) {
            grouped[t.symbol] = { pnl: 0, count: 0, wins: 0 };
        }
        grouped[t.symbol].pnl += t.pnl;
        grouped[t.symbol].count += 1;
        if (t.pnl > 0) grouped[t.symbol].wins += 1;
    });
    return Object.entries(grouped)
        .map(([symbol, data]) => ({
            symbol,
            pnl: data.pnl,
            count: data.count,
            winRate: (data.wins / data.count) * 100
        }))
        .sort((a, b) => b.pnl - a.pnl); // Sort by PnL desc
  }, [trades]);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Advanced Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard title="Sharpe Ratio" value={stats.sharpeRatio} icon={Trophy} color="text-yellow-400" />
        <StatCard title="Max Drawdown" value={`-$${stats.maxDrawdown.toLocaleString()}`} icon={TrendingDown} color="text-rose-400" />
        <StatCard title="Best Day" value={`+$${stats.bestDay.toLocaleString()}`} icon={BarChart2} color="text-emerald-400" />
        <StatCard title="Worst Day" value={`-$${Math.abs(stats.worstDay).toLocaleString()}`} icon={AlertTriangle} color="text-orange-400" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Performance */}
        <div className="bg-dark-800 rounded-xl border border-slate-700 p-6 shadow-sm">
            <h3 className="text-lg font-semibold mb-6 text-slate-200">月次損益 (Monthly PnL)</h3>
            <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={monthlyData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                        <XAxis dataKey="month" stroke="#64748b" tick={{fontSize: 12}} />
                        <YAxis stroke="#64748b" tick={{fontSize: 12}} />
                        <Tooltip 
                            contentStyle={{ backgroundColor: '#1e293b', borderColor: '#475569', color: '#f1f5f9' }}
                            cursor={{fill: '#334155', opacity: 0.2}}
                        />
                        <Bar dataKey="pnl">
                            {monthlyData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.pnl >= 0 ? '#10b981' : '#ef4444'} />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>

        {/* Symbol Performance */}
        <div className="bg-dark-800 rounded-xl border border-slate-700 p-6 shadow-sm">
            <h3 className="text-lg font-semibold mb-6 text-slate-200">銘柄別パフォーマンス (By Symbol)</h3>
            <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={symbolData} layout="vertical">
                        <CartesianGrid strokeDasharray="3 3" stroke="#334155" horizontal={false} />
                        <XAxis type="number" stroke="#64748b" tick={{fontSize: 12}} />
                        <YAxis dataKey="symbol" type="category" stroke="#64748b" tick={{fontSize: 11}} width={60} />
                        <Tooltip 
                            contentStyle={{ backgroundColor: '#1e293b', borderColor: '#475569', color: '#f1f5f9' }}
                            cursor={{fill: '#334155', opacity: 0.2}}
                        />
                        <Bar dataKey="pnl" barSize={20}>
                            {symbolData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.pnl >= 0 ? '#3b82f6' : '#f59e0b'} />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
      </div>

       {/* Detailed Metrics Table */}
       <div className="bg-dark-800 rounded-xl border border-slate-700 overflow-hidden shadow-sm">
            <div className="px-6 py-4 border-b border-slate-700">
                <h3 className="text-lg font-semibold text-slate-200">銘柄別詳細データ</h3>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                    <thead className="bg-dark-900/50 text-slate-400 font-medium">
                        <tr>
                            <th className="px-6 py-3">銘柄</th>
                            <th className="px-6 py-3 text-right">合計損益 (Net PnL)</th>
                            <th className="px-6 py-3 text-right">トレード数</th>
                            <th className="px-6 py-3 text-right">勝率 (Win Rate)</th>
                            <th className="px-6 py-3 text-right">平均損益</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                        {symbolData.map((d) => (
                            <tr key={d.symbol} className="hover:bg-slate-800/50">
                                <td className="px-6 py-3 font-semibold text-white">{d.symbol}</td>
                                <td className={`px-6 py-3 text-right ${d.pnl >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                                    ${d.pnl.toLocaleString()}
                                </td>
                                <td className="px-6 py-3 text-right text-slate-300">{d.count}</td>
                                <td className="px-6 py-3 text-right text-blue-400">{d.winRate.toFixed(1)}%</td>
                                <td className="px-6 py-3 text-right text-slate-300">
                                    ${(d.pnl / d.count).toFixed(2)}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
       </div>
    </div>
  );
};

const StatCard = ({ title, value, icon: Icon, color }: any) => (
    <div className="bg-dark-800 rounded-xl border border-slate-700 p-5 shadow-sm flex items-center">
        <div className={`p-3 rounded-full bg-slate-800 mr-4 ${color}`}>
            <Icon size={24} />
        </div>
        <div>
            <p className="text-slate-500 text-xs uppercase font-bold tracking-wider">{title}</p>
            <p className="text-xl font-bold text-white mt-1">{value}</p>
        </div>
    </div>
);