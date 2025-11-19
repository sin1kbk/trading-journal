import React, { useState } from 'react';
import { X, Download, CheckCircle, Loader2, AlertCircle } from 'lucide-react';
import { fetchIBKRFlexQuery } from '../services/ibkrService';
import { Trade } from '../types';

interface ImportModalProps {
    onClose: () => void;
    onImport: (trades: Trade[]) => void;
}

export const ImportModal: React.FC<ImportModalProps> = ({ onClose, onImport }) => {
    const [token, setToken] = useState('');
    const [queryId, setQueryId] = useState('');
    const [status, setStatus] = useState<'IDLE' | 'LOADING' | 'SUCCESS' | 'ERROR'>('IDLE');
    const [importedCount, setImportedCount] = useState(0);

    const handleSync = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!token || !queryId) return;

        setStatus('LOADING');
        try {
            const trades = await fetchIBKRFlexQuery(token, queryId);
            onImport(trades);
            setImportedCount(trades.length);
            setStatus('SUCCESS');
            // Wait a bit longer so the user sees the success message
            setTimeout(() => {
                onClose();
            }, 2000);
        } catch (error) {
            console.error("Import failed:", error);
            setStatus('ERROR');
        }
    };

    return (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-dark-900 border border-slate-700 rounded-xl w-full max-w-md shadow-2xl overflow-hidden">
                <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-dark-800/50">
                    <h3 className="text-lg font-bold text-white flex items-center gap-2">
                        <Download size={20} className="text-blue-500" />
                        IBKR Flex Query 連携
                    </h3>
                    <button onClick={onClose} className="text-slate-400 hover:text-white">
                        <X size={20} />
                    </button>
                </div>

                <div className="p-6">
                    {status === 'SUCCESS' ? (
                        <div className="text-center py-8 animate-fadeIn">
                            <CheckCircle size={48} className="text-emerald-500 mx-auto mb-4" />
                            <h4 className="text-xl font-bold text-white mb-2">同期完了</h4>
                            <p className="text-slate-400">{importedCount}件の新しいトレードを取り込みました。</p>
                        </div>
                    ) : (
                        <form onSubmit={handleSync} className="space-y-4">
                            <div className="bg-blue-900/20 border border-blue-800 rounded-lg p-3 mb-4">
                                <p className="text-xs text-blue-300 leading-relaxed">
                                    Interactive BrokersのAccount ManagementでFlex Queryを作成し、TokenとQuery IDを入力してください。
                                </p>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Flex Token</label>
                                <input 
                                    type="password" 
                                    value={token}
                                    onChange={(e) => setToken(e.target.value)}
                                    className="w-full bg-dark-800 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm focus:border-blue-500 focus:outline-none"
                                    placeholder="Enter your IBKR Token"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Query ID</label>
                                <input 
                                    type="text" 
                                    value={queryId}
                                    onChange={(e) => setQueryId(e.target.value)}
                                    className="w-full bg-dark-800 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm focus:border-blue-500 focus:outline-none"
                                    placeholder="Enter Query ID"
                                />
                            </div>

                            {status === 'ERROR' && (
                                <div className="flex items-center text-rose-400 text-sm bg-rose-900/20 p-2 rounded border border-rose-900">
                                    <AlertCircle size={16} className="mr-2" />
                                    同期に失敗しました。認証情報またはネットワークを確認してください。
                                </div>
                            )}

                            <button 
                                type="submit"
                                disabled={status === 'LOADING' || !token || !queryId}
                                className="w-full mt-4 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 disabled:text-slate-500 text-white font-medium py-2.5 rounded-lg transition-all flex items-center justify-center"
                            >
                                {status === 'LOADING' ? (
                                    <>
                                        <Loader2 size={18} className="animate-spin mr-2" />
                                        IBKRと通信中...
                                    </>
                                ) : (
                                    '同期を開始 (Sync)'
                                )}
                            </button>
                        </form>
                    )}
                </div>
            </div>
        </div>
    );
};