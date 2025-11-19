import React, { useState } from 'react';
import { X, Download, CheckCircle, Loader2, AlertCircle, FileCode, Globe, Copy } from 'lucide-react';
import { fetchIBKRFlexQuery, parseIBKRXml } from '../services/ibkrService';
import { Trade } from '../types';

interface ImportModalProps {
    onClose: () => void;
    onImport: (trades: Trade[]) => void;
}

export const ImportModal: React.FC<ImportModalProps> = ({ onClose, onImport }) => {
    const [mode, setMode] = useState<'API' | 'XML'>('API');
    const [token, setToken] = useState('');
    const [queryId, setQueryId] = useState('');
    const [xmlContent, setXmlContent] = useState('');
    const [status, setStatus] = useState<'IDLE' | 'LOADING' | 'SUCCESS' | 'ERROR'>('IDLE');
    const [errorMsg, setErrorMsg] = useState('');
    const [importedCount, setImportedCount] = useState(0);

    const handleApiSync = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!token || !queryId) return;

        setStatus('LOADING');
        setErrorMsg('');
        try {
            const trades = await fetchIBKRFlexQuery(token, queryId);
            finalizeImport(trades);
        } catch (error: any) {
            console.error("API Import failed:", error);
            setStatus('ERROR');
            setErrorMsg(error.message || "通信エラーが発生しました。");
        }
    };

    const handleXmlParse = (e: React.FormEvent) => {
        e.preventDefault();
        if (!xmlContent) return;

        setStatus('LOADING');
        setErrorMsg('');
        try {
            const trades = parseIBKRXml(xmlContent);
            if (trades.length === 0) {
                throw new Error("有効なトレードデータが見つかりませんでした。XMLフォーマットを確認してください。");
            }
            finalizeImport(trades);
        } catch (error: any) {
            console.error("XML Parse failed:", error);
            setStatus('ERROR');
            setErrorMsg(error.message || "XMLの解析に失敗しました。");
        }
    };

    const finalizeImport = (trades: Trade[]) => {
        onImport(trades);
        setImportedCount(trades.length);
        setStatus('SUCCESS');
        setTimeout(() => {
            onClose();
        }, 2000);
    };

    return (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-dark-900 border border-slate-700 rounded-xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
                <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-dark-800/50">
                    <h3 className="text-lg font-bold text-white flex items-center gap-2">
                        <Download size={20} className="text-blue-500" />
                        IBKR Sync
                    </h3>
                    <button onClick={onClose} className="text-slate-400 hover:text-white">
                        <X size={20} />
                    </button>
                </div>

                {/* Tabs */}
                <div className="flex border-b border-slate-800">
                    <button 
                        onClick={() => { setMode('API'); setStatus('IDLE'); }}
                        className={`flex-1 py-3 text-sm font-medium transition-colors flex items-center justify-center gap-2 ${mode === 'API' ? 'text-blue-400 border-b-2 border-blue-500 bg-blue-900/10' : 'text-slate-400 hover:text-slate-200'}`}
                    >
                        <Globe size={16} /> API連携
                    </button>
                    <button 
                        onClick={() => { setMode('XML'); setStatus('IDLE'); }}
                        className={`flex-1 py-3 text-sm font-medium transition-colors flex items-center justify-center gap-2 ${mode === 'XML' ? 'text-blue-400 border-b-2 border-blue-500 bg-blue-900/10' : 'text-slate-400 hover:text-slate-200'}`}
                    >
                        <FileCode size={16} /> XML直接入力
                    </button>
                </div>

                <div className="p-6 overflow-y-auto">
                    {status === 'SUCCESS' ? (
                        <div className="text-center py-8 animate-fadeIn">
                            <CheckCircle size={48} className="text-emerald-500 mx-auto mb-4" />
                            <h4 className="text-xl font-bold text-white mb-2">インポート成功</h4>
                            <p className="text-slate-400">{importedCount}件のトレードを取り込みました。</p>
                        </div>
                    ) : (
                        <>
                            {mode === 'API' ? (
                                <form onSubmit={handleApiSync} className="space-y-4">
                                    <div className="bg-blue-900/20 border border-blue-800 rounded-lg p-3 mb-4">
                                        <p className="text-xs text-blue-300 leading-relaxed">
                                            IBKRのAccount ManagementでFlex Queryを作成し、TokenとQuery IDを入力してください。<br/>
                                            <span className="opacity-70 mt-1 block text-[10px]">※ブラウザのセキュリティ設定(CORS)により、直接接続がブロックされる場合は「XML直接入力」をご利用ください。</span>
                                        </p>
                                    </div>

                                    <div>
                                        <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Flex Token</label>
                                        <input 
                                            type="password" 
                                            value={token}
                                            onChange={(e) => setToken(e.target.value)}
                                            className="w-full bg-dark-800 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm focus:border-blue-500 focus:outline-none"
                                            placeholder="Enter IBKR Token"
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

                                    <button 
                                        type="submit"
                                        disabled={status === 'LOADING' || !token || !queryId}
                                        className="w-full mt-2 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 disabled:text-slate-500 text-white font-medium py-2.5 rounded-lg transition-all flex items-center justify-center"
                                    >
                                        {status === 'LOADING' ? <Loader2 size={18} className="animate-spin mr-2" /> : '同期を開始'}
                                    </button>
                                </form>
                            ) : (
                                <form onSubmit={handleXmlParse} className="space-y-4">
                                    <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-3 mb-4">
                                        <p className="text-xs text-slate-300 leading-relaxed">
                                            IBKRからダウンロードしたFlex QueryのXMLデータをここに貼り付けてください。
                                        </p>
                                    </div>
                                    
                                    <textarea 
                                        value={xmlContent}
                                        onChange={(e) => setXmlContent(e.target.value)}
                                        className="w-full h-48 bg-dark-800 border border-slate-700 rounded-lg p-3 text-xs font-mono text-slate-300 focus:border-blue-500 focus:outline-none resize-none"
                                        placeholder="<FlexQueryResponse>..."
                                    />

                                    <button 
                                        type="submit"
                                        disabled={status === 'LOADING' || !xmlContent}
                                        className="w-full mt-2 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 disabled:text-slate-500 text-white font-medium py-2.5 rounded-lg transition-all flex items-center justify-center"
                                    >
                                        {status === 'LOADING' ? <Loader2 size={18} className="animate-spin mr-2" /> : 'XMLを解析してインポート'}
                                    </button>
                                </form>
                            )}

                            {status === 'ERROR' && (
                                <div className="mt-4 flex items-start text-rose-400 text-sm bg-rose-900/20 p-3 rounded border border-rose-900">
                                    <AlertCircle size={18} className="mr-2 shrink-0 mt-0.5" />
                                    <span className="flex-1">{errorMsg}</span>
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};