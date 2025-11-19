import React, { useState } from 'react';
import { Trade, TradeType, TradeStatus } from '../types';
import { SETUPS, MISTAKES } from '../constants';
import { X } from 'lucide-react';

interface TradeFormProps {
  onClose: () => void;
  onSave: (trade: Trade) => void;
}

export const TradeForm: React.FC<TradeFormProps> = ({ onClose, onSave }) => {
  const [formData, setFormData] = useState({
    symbol: '',
    type: 'LONG' as TradeType,
    entryPrice: '',
    exitPrice: '',
    quantity: '',
    entryDate: new Date().toISOString().split('T')[0],
    exitDate: new Date().toISOString().split('T')[0],
    setup: SETUPS[0],
    notes: '',
    mistakes: [] as string[],
    fee: '0',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const entry = parseFloat(formData.entryPrice);
    const exit = parseFloat(formData.exitPrice);
    const qty = parseFloat(formData.quantity);
    const fees = parseFloat(formData.fee);
    
    let rawPnl = (exit - entry) * qty;
    if (formData.type === 'SHORT') {
      rawPnl = (entry - exit) * qty;
    }
    const finalPnl = rawPnl - fees;

    let status: TradeStatus = 'BE';
    if (finalPnl > 0) status = 'WIN';
    if (finalPnl < 0) status = 'LOSS';

    const newTrade: Trade = {
      id: crypto.randomUUID(),
      symbol: formData.symbol.toUpperCase(),
      type: formData.type,
      entryPrice: entry,
      exitPrice: exit,
      quantity: qty,
      entryDate: formData.entryDate,
      exitDate: formData.exitDate,
      status,
      pnl: finalPnl,
      fee: fees,
      setup: formData.setup,
      mistakes: formData.mistakes,
      notes: formData.notes
    };

    onSave(newTrade);
  };

  const toggleMistake = (mistake: string) => {
    if (formData.mistakes.includes(mistake)) {
      setFormData(prev => ({ ...prev, mistakes: prev.mistakes.filter(m => m !== mistake) }));
    } else {
      setFormData(prev => ({ ...prev, mistakes: [...prev.mistakes, mistake] }));
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-dark-900 border border-slate-700 rounded-xl w-full max-w-2xl shadow-2xl flex flex-col max-h-[90vh]">
        <div className="flex items-center justify-between p-6 border-b border-slate-800">
          <h2 className="text-xl font-bold text-white">新規トレード記録</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
          
          {/* Row 1 */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-1">銘柄 (Symbol)</label>
              <input 
                required
                type="text" 
                className="w-full bg-dark-800 border border-slate-700 rounded-lg px-3 py-2 text-white focus:border-blue-500 focus:outline-none uppercase"
                value={formData.symbol}
                onChange={e => setFormData({...formData, symbol: e.target.value})}
                placeholder="BTC/USD"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-1">タイプ</label>
              <div className="flex gap-2">
                <button 
                  type="button"
                  className={`flex-1 py-2 rounded-lg font-medium text-sm border ${formData.type === 'LONG' ? 'bg-blue-600 border-blue-500 text-white' : 'bg-dark-800 border-slate-700 text-slate-400'}`}
                  onClick={() => setFormData({...formData, type: 'LONG'})}
                >
                  LONG
                </button>
                <button 
                  type="button"
                  className={`flex-1 py-2 rounded-lg font-medium text-sm border ${formData.type === 'SHORT' ? 'bg-orange-600 border-orange-500 text-white' : 'bg-dark-800 border-slate-700 text-slate-400'}`}
                  onClick={() => setFormData({...formData, type: 'SHORT'})}
                >
                  SHORT
                </button>
              </div>
            </div>
          </div>

          {/* Row 2: Prices */}
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-1">エントリー価格</label>
              <input 
                required
                type="number" 
                step="any"
                className="w-full bg-dark-800 border border-slate-700 rounded-lg px-3 py-2 text-white focus:border-blue-500 focus:outline-none"
                value={formData.entryPrice}
                onChange={e => setFormData({...formData, entryPrice: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-1">エグジット価格</label>
              <input 
                required
                type="number" 
                step="any"
                className="w-full bg-dark-800 border border-slate-700 rounded-lg px-3 py-2 text-white focus:border-blue-500 focus:outline-none"
                value={formData.exitPrice}
                onChange={e => setFormData({...formData, exitPrice: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-1">数量</label>
              <input 
                required
                type="number" 
                step="any"
                className="w-full bg-dark-800 border border-slate-700 rounded-lg px-3 py-2 text-white focus:border-blue-500 focus:outline-none"
                value={formData.quantity}
                onChange={e => setFormData({...formData, quantity: e.target.value})}
              />
            </div>
          </div>

           {/* Row 3: Dates & Fees */}
           <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-1">エントリー日</label>
              <input 
                type="date" 
                className="w-full bg-dark-800 border border-slate-700 rounded-lg px-3 py-2 text-white focus:border-blue-500 focus:outline-none"
                value={formData.entryDate}
                onChange={e => setFormData({...formData, entryDate: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-1">決済日</label>
              <input 
                type="date" 
                className="w-full bg-dark-800 border border-slate-700 rounded-lg px-3 py-2 text-white focus:border-blue-500 focus:outline-none"
                value={formData.exitDate}
                onChange={e => setFormData({...formData, exitDate: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-1">手数料</label>
              <input 
                type="number" 
                step="any"
                className="w-full bg-dark-800 border border-slate-700 rounded-lg px-3 py-2 text-white focus:border-blue-500 focus:outline-none"
                value={formData.fee}
                onChange={e => setFormData({...formData, fee: e.target.value})}
              />
            </div>
          </div>

          {/* Setup */}
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-1">セットアップ (戦略)</label>
            <select 
              className="w-full bg-dark-800 border border-slate-700 rounded-lg px-3 py-2 text-white focus:border-blue-500 focus:outline-none"
              value={formData.setup}
              onChange={e => setFormData({...formData, setup: e.target.value})}
            >
              {SETUPS.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-1">トレードノート (思考・感情)</label>
            <textarea 
              rows={4}
              className="w-full bg-dark-800 border border-slate-700 rounded-lg px-3 py-2 text-white focus:border-blue-500 focus:outline-none resize-none"
              placeholder="なぜエントリーしたか？感情はどうだったか？"
              value={formData.notes}
              onChange={e => setFormData({...formData, notes: e.target.value})}
            />
          </div>

          {/* Mistakes */}
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-2">ミス・反省点 (タグ)</label>
            <div className="flex flex-wrap gap-2">
              {MISTAKES.map(m => (
                <button
                  key={m}
                  type="button"
                  onClick={() => toggleMistake(m)}
                  className={`px-3 py-1 rounded-full text-xs font-medium transition-colors border ${
                    formData.mistakes.includes(m) 
                      ? 'bg-rose-900/50 text-rose-300 border-rose-500' 
                      : 'bg-dark-800 text-slate-400 border-slate-700 hover:border-slate-500'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

        </form>

        <div className="p-6 border-t border-slate-800 flex justify-end gap-3">
          <button 
            onClick={onClose}
            className="px-4 py-2 text-slate-300 hover:bg-slate-800 rounded-lg transition-colors"
          >
            キャンセル
          </button>
          <button 
            onClick={handleSubmit}
            className="px-6 py-2 bg-blue-600 hover:bg-blue-500 text-white font-medium rounded-lg transition-colors shadow-lg shadow-blue-900/20"
          >
            保存する
          </button>
        </div>
      </div>
    </div>
  );
};