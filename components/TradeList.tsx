import React, { useState } from 'react';
import { Trade, TradeStatus } from '../types';
import { MoreHorizontal, Trash2, MessageSquareQuote, Tag } from 'lucide-react';
import { analyzeTrade } from '../services/geminiService';

interface TradeListProps {
  trades: Trade[];
  onDelete: (id: string) => void;
}

export const TradeList: React.FC<TradeListProps> = ({ trades, onDelete }) => {
  // Sort by date desc
  const sortedTrades = [...trades].sort((a, b) => new Date(b.exitDate).getTime() - new Date(a.exitDate).getTime());

  const [expandedId, setExpandedId] = useState<string | null>(null);

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  return (
    <div className="bg-dark-800 rounded-xl border border-slate-700 overflow-hidden shadow-sm max-w-7xl mx-auto">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-dark-900/50 text-slate-400 font-medium border-b border-slate-700">
            <tr>
              <th className="px-6 py-4">日付</th>
              <th className="px-6 py-4">銘柄</th>
              <th className="px-6 py-4">タイプ</th>
              <th className="px-6 py-4">セットアップ</th>
              <th className="px-6 py-4 text-right">PnL</th>
              <th className="px-6 py-4 text-center">ステータス</th>
              <th className="px-6 py-4"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {sortedTrades.map((trade) => (
              <React.Fragment key={trade.id}>
                <tr 
                  className={`hover:bg-slate-800/50 transition-colors cursor-pointer ${expandedId === trade.id ? 'bg-slate-800/50' : ''}`}
                  onClick={() => toggleExpand(trade.id)}
                >
                  <td className="px-6 py-4 text-slate-300">{trade.entryDate}</td>
                  <td className="px-6 py-4 font-semibold text-white">{trade.symbol}</td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${
                      trade.type === 'LONG' ? 'bg-blue-500/10 text-blue-400' : 'bg-orange-500/10 text-orange-400'
                    }`}>
                      {trade.type}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-slate-400">{trade.setup}</td>
                  <td className={`px-6 py-4 text-right font-bold ${trade.pnl > 0 ? 'text-emerald-400' : trade.pnl < 0 ? 'text-rose-400' : 'text-slate-400'}`}>
                    {trade.pnl > 0 ? '+' : ''}{trade.pnl.toLocaleString()}
                  </td>
                  <td className="px-6 py-4 text-center">
                    <StatusBadge status={trade.status} />
                  </td>
                  <td className="px-6 py-4 text-right text-slate-500">
                    <MoreHorizontal size={16} />
                  </td>
                </tr>
                {expandedId === trade.id && (
                  <tr>
                    <td colSpan={7} className="px-6 py-0 bg-dark-900/30">
                      <TradeDetail trade={trade} onDelete={onDelete} />
                    </td>
                  </tr>
                )}
              </React.Fragment>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const StatusBadge = ({ status }: { status: TradeStatus }) => {
  const styles = {
    WIN: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    LOSS: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
    BE: 'bg-slate-500/10 text-slate-400 border-slate-500/20',
    OPEN: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  };
  
  return (
    <span className={`inline-flex items-center justify-center px-2.5 py-0.5 rounded-full border text-xs font-medium w-16 ${styles[status]}`}>
      {status}
    </span>
  );
};

const TradeDetail: React.FC<{ trade: Trade; onDelete: (id: string) => void }> = ({ trade, onDelete }) => {
  const [aiFeedback, setAiFeedback] = useState<string>("");
  const [loading, setLoading] = useState(false);

  const handleAnalyze = async () => {
    setLoading(true);
    const res = await analyzeTrade(trade);
    setAiFeedback(res);
    setLoading(false);
  };

  return (
    <div className="p-6 border-b border-slate-800 animate-fadeIn">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Details */}
        <div className="lg:col-span-2 space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 bg-dark-800 rounded-lg border border-slate-700">
             <div>
                <p className="text-xs text-slate-500">Entry Price</p>
                <p className="text-white font-mono">{trade.entryPrice}</p>
             </div>
             <div>
                <p className="text-xs text-slate-500">Exit Price</p>
                <p className="text-white font-mono">{trade.exitPrice}</p>
             </div>
             <div>
                <p className="text-xs text-slate-500">Quantity</p>
                <p className="text-white font-mono">{trade.quantity}</p>
             </div>
             <div>
                <p className="text-xs text-slate-500">Fees</p>
                <p className="text-white font-mono">${trade.fee}</p>
             </div>
          </div>

          <div className="bg-dark-800 rounded-lg border border-slate-700 p-4">
             <h4 className="text-slate-400 text-sm font-medium mb-2 flex items-center gap-2">
                <MessageSquareQuote size={16}/> 
                トレードメモ
             </h4>
             <p className="text-slate-200 whitespace-pre-wrap text-sm">{trade.notes}</p>
          </div>
          
          {trade.mistakes.length > 0 && (
            <div className="flex flex-wrap gap-2">
               {trade.mistakes.map(m => (
                 <span key={m} className="inline-flex items-center px-2.5 py-1 rounded text-xs font-medium bg-rose-900/30 text-rose-300 border border-rose-800">
                    <Tag size={12} className="mr-1"/> {m}
                 </span>
               ))}
            </div>
          )}
        </div>

        {/* Right: Actions & AI */}
        <div className="space-y-4">
           <div className="bg-indigo-900/20 border border-indigo-500/30 rounded-lg p-4">
              <h4 className="text-indigo-300 font-semibold text-sm mb-3">AI Analysis</h4>
              {!aiFeedback ? (
                <button 
                  onClick={handleAnalyze}
                  disabled={loading}
                  className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm rounded transition-colors disabled:opacity-50"
                >
                  {loading ? '分析中...' : 'このトレードを分析する'}
                </button>
              ) : (
                <div className="text-sm text-indigo-100 leading-relaxed whitespace-pre-wrap max-h-64 overflow-y-auto pr-2 custom-scrollbar">
                  {aiFeedback}
                </div>
              )}
           </div>

           <div className="flex justify-end pt-4">
              <button 
                onClick={(e) => { e.stopPropagation(); onDelete(trade.id); }}
                className="flex items-center text-rose-400 hover:text-rose-300 text-sm transition-colors"
              >
                <Trash2 size={16} className="mr-1" />
                削除
              </button>
           </div>
        </div>
      </div>
    </div>
  );
};