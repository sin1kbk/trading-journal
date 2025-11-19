import React, { useState, useEffect, useMemo } from 'react';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { TradeList } from './components/TradeList';
import { TradeForm } from './components/TradeForm';
import { Analytics } from './components/Analytics';
import { ImportModal } from './components/ImportModal';
import { MOCK_TRADES } from './constants';
import { Trade, ViewMode } from './types';
import { PlusCircle, DownloadCloud } from 'lucide-react';

export default function App() {
  const [trades, setTrades] = useState<Trade[]>([]);
  const [currentView, setCurrentView] = useState<ViewMode>('DASHBOARD');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isImportOpen, setIsImportOpen] = useState(false);
  
  // Initialize with mock data
  useEffect(() => {
    setTrades(MOCK_TRADES);
  }, []);

  const handleSaveTrade = (trade: Trade) => {
    setTrades(prev => [trade, ...prev]);
    setIsFormOpen(false);
  };

  const handleDeleteTrade = (id: string) => {
    setTrades(prev => prev.filter(t => t.id !== id));
  };

  const handleImportTrades = (newTrades: Trade[]) => {
    setTrades(prev => [...newTrades, ...prev]);
  };

  // Compute Cumulative PnL for the chart in Dashboard
  const cumulativeData = useMemo(() => {
    let total = 0;
    // Sort by date ascending for the chart
    const sortedTrades = [...trades].sort((a, b) => new Date(a.exitDate).getTime() - new Date(b.exitDate).getTime());
    
    return sortedTrades.map(t => {
      total += t.pnl;
      return {
        date: t.exitDate,
        equity: total,
        pnl: t.pnl
      };
    });
  }, [trades]);

  const renderContent = () => {
    switch (currentView) {
      case 'DASHBOARD':
        return <Dashboard trades={trades} cumulativeData={cumulativeData} />;
      case 'JOURNAL':
        return <TradeList trades={trades} onDelete={handleDeleteTrade} />;
      case 'ANALYTICS':
        return <Analytics trades={trades} />;
      default:
        return <Dashboard trades={trades} cumulativeData={cumulativeData} />;
    }
  };

  const getTitle = () => {
      if (currentView === 'DASHBOARD') return 'ダッシュボード';
      if (currentView === 'JOURNAL') return 'トレード日誌';
      if (currentView === 'ANALYTICS') return '分析レポート';
      return 'TradeSync AI';
  }

  return (
    <div className="flex h-screen bg-dark-900 text-slate-100 overflow-hidden font-sans">
      {/* Sidebar Navigation */}
      <Sidebar currentView={currentView} setView={setCurrentView} />

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden relative">
        <header className="h-16 border-b border-slate-800 flex items-center justify-between px-8 bg-dark-900/50 backdrop-blur-md z-10">
          <h1 className="text-xl font-bold text-white tracking-wide">
            {getTitle()}
          </h1>
          <div className="flex items-center gap-3">
            <button 
                onClick={() => setIsImportOpen(true)}
                className="flex items-center gap-2 bg-dark-800 hover:bg-slate-700 text-slate-300 border border-slate-700 px-4 py-2 rounded-lg text-sm font-medium transition-all"
            >
                <DownloadCloud size={18} />
                <span className="hidden sm:inline">IBKR Sync</span>
            </button>
            <button 
                onClick={() => setIsFormOpen(true)}
                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition-all shadow-lg shadow-blue-900/20"
            >
                <PlusCircle size={18} />
                新規トレード
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-8 scroll-smooth">
            {renderContent()}
        </div>
      </main>

      {/* Modal Forms */}
      {isFormOpen && (
        <TradeForm 
          onClose={() => setIsFormOpen(false)} 
          onSave={handleSaveTrade} 
        />
      )}
      
      {isImportOpen && (
          <ImportModal 
            onClose={() => setIsImportOpen(false)}
            onImport={handleImportTrades}
          />
      )}
    </div>
  );
}