import React from 'react';
import { LayoutDashboard, BookOpen, TrendingUp, Settings, PieChart } from 'lucide-react';
import { ViewMode } from '../types';

interface SidebarProps {
  currentView: ViewMode;
  setView: (view: ViewMode) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentView, setView }) => {
  const navItems = [
    { id: 'DASHBOARD', label: 'ダッシュボード', icon: LayoutDashboard },
    { id: 'JOURNAL', label: '日誌・履歴', icon: BookOpen },
    { id: 'ANALYTICS', label: '分析レポート', icon: PieChart },
  ];

  return (
    <aside className="w-64 bg-dark-800 border-r border-slate-800 flex flex-col">
      <div className="h-16 flex items-center px-6 border-b border-slate-800">
        <TrendingUp className="text-blue-500 mr-2" size={24} />
        <span className="text-lg font-bold text-white tracking-wider">TradeSync AI</span>
      </div>

      <nav className="flex-1 py-6 px-3 space-y-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setView(item.id as ViewMode)}
              className={`w-full flex items-center px-4 py-3 rounded-lg transition-colors duration-200 ${
                isActive 
                  ? 'bg-blue-600/10 text-blue-400 border border-blue-600/20' 
                  : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
              }`}
            >
              <Icon size={20} className="mr-3" />
              <span className="font-medium">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-800">
        <button className="w-full flex items-center px-4 py-3 text-slate-500 hover:text-slate-300 transition-colors">
          <Settings size={20} className="mr-3" />
          <span>設定</span>
        </button>
      </div>
    </aside>
  );
};