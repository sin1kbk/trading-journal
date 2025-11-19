import { GoogleGenAI, Type } from "@google/genai";
import { Trade } from "../types";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

export const analyzeTrade = async (trade: Trade): Promise<string> => {
  try {
    const prompt = `
    あなたはプロのトレーディングコーチです。以下のトレードデータを分析し、日本語でフィードバックを提供してください。
    
    トレード詳細:
    銘柄: ${trade.symbol}
    タイプ: ${trade.type}
    セットアップ: ${trade.setup}
    結果: ${trade.status} (PnL: ${trade.pnl})
    反省点タグ: ${trade.mistakes.join(', ') || 'なし'}
    トレーダーのメモ: "${trade.notes}"
    
    以下の構成でアドバイスをください:
    1. **分析**: トレードの良かった点と悪かった点。
    2. **心理分析**: 反省点タグやメモから読み取れる心理状態。
    3. **改善アクション**: 次回同様の場面でどうすべきか。
    
    簡潔に、しかし具体的に記述してください。
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "分析を生成できませんでした。";
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    return "AI分析中にエラーが発生しました。APIキーが正しく設定されているか確認してください。";
  }
};

export const analyzeJournal = async (trades: Trade[]): Promise<string> => {
  try {
    const recentTrades = trades.slice(0, 10); // Analyze last 10 trades to save context
    const tradeSummary = recentTrades.map(t => 
      `- ${t.entryDate}: ${t.symbol} (${t.status}, PnL: ${t.pnl}) Setup: ${t.setup}, Mistakes: ${t.mistakes.join(', ')}`
    ).join('\n');

    const prompt = `
    以下の最近の10件のトレード履歴を分析し、このトレーダーの現在の傾向と改善点を日本語で要約してください。

    履歴:
    ${tradeSummary}

    出力形式:
    1. **傾向**: 勝ちパターンと負けパターンの特定。
    2. **注意すべき癖**: 繰り返しているミス（FOMOなど）があれば指摘。
    3. **コーチングアドバイス**: 全体的なパフォーマンス向上のための具体的なアドバイス。
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview', // Using pro for deeper reasoning on multiple items
      contents: prompt,
    });

    return response.text || "分析を生成できませんでした。";
  } catch (error) {
     console.error("Gemini Journal Analysis Error:", error);
     return "AI分析中にエラーが発生しました。";
  }
}