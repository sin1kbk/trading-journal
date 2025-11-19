import { Trade, TradeType, TradeStatus } from "../types";

// IBKR Flex Query API Base URL
const IBKR_API_URL = "https://www.interactivebrokers.com/Universal/servlet/FlexStatementService.SendRequest";

/**
 * Helper to generate a unique ID for imported trades
 */
const generateId = () => {
    return `ibkr-${Date.now().toString(36)}-${Math.random().toString(36).substr(2, 9)}`;
};

/**
 * Fetches trade data from IBKR Flex Query Service.
 * NOTE: Direct calls from the browser will likely be blocked by CORS policies unless a proxy is used.
 */
export const fetchIBKRFlexQuery = async (token: string, queryId: string): Promise<Trade[]> => {
    // 1. Request the Flex Query Report
    const queryUrl = `${IBKR_API_URL}?t=${token}&q=${queryId}&v=3`;
    
    try {
        const response = await fetch(queryUrl, {
            method: 'GET',
            headers: {
                'Accept': 'application/xml',
            },
            // mode: 'no-cors' // Cannot use no-cors because we need to read the body
        });

        if (!response.ok) {
            throw new Error(`IBKR API Error: ${response.status} ${response.statusText}`);
        }

        const xmlText = await response.text();
        return parseIBKRXml(xmlText);

    } catch (error: any) {
        console.error("IBKR Fetch Error:", error);
        // Rethrow to let the UI handle the error (e.g., suggesting XML paste)
        throw new Error(`Connection failed: ${error.message}. Note: Browser CORS policies may block direct API calls. Please use the XML Paste feature.`);
    }
};

/**
 * Parses the raw XML string from IBKR into Trade objects.
 */
export const parseIBKRXml = (xmlText: string): Trade[] => {
    const parser = new DOMParser();
    const xmlDoc = parser.parseFromString(xmlText, "text/xml");

    // Check for API errors in XML
    const errorCode = xmlDoc.getElementsByTagName("ErrorCode")[0];
    const errorMessage = xmlDoc.getElementsByTagName("ErrorMessage")[0];
    if (errorCode || errorMessage) {
        throw new Error(`IBKR API Error: ${errorCode?.textContent} - ${errorMessage?.textContent}`);
    }

    const trades: Trade[] = [];
    const tradeNodes = xmlDoc.getElementsByTagName("Trade");

    // Loop through all <Trade> elements
    // Note: This logic assumes the Flex Query is configured to return "Trades" (Executions).
    // For closed positions with calculated PnL, one should parse <ClosedTrade> if available.
    // Here we attempt to map standard Trade execution attributes.
    for (let i = 0; i < tradeNodes.length; i++) {
        const node = tradeNodes[i];
        
        try {
            // Extract attributes
            const symbol = node.getAttribute("symbol") || "UNKNOWN";
            const buySell = node.getAttribute("buySell") || "BUY";
            const quantity = parseFloat(node.getAttribute("quantity") || "0");
            const price = parseFloat(node.getAttribute("tradePrice") || "0");
            const dateStr = node.getAttribute("tradeDate"); // Format: YYYYMMDD
            const timeStr = node.getAttribute("tradeTime"); // Format: HHmmss or HH:mm:ss
            const comm = parseFloat(node.getAttribute("ibCommission") || "0");
            const realizedPnL = parseFloat(node.getAttribute("fifoPnlRealized") || "0");
            
            // Format Date: YYYYMMDD -> YYYY-MM-DD
            let formattedDate = new Date().toISOString().split('T')[0];
            if (dateStr && dateStr.length === 8) {
                formattedDate = `${dateStr.substring(0, 4)}-${dateStr.substring(4, 6)}-${dateStr.substring(6, 8)}`;
            }

            const type: TradeType = buySell === "BUY" ? "LONG" : "SHORT";
            
            // Determine Status based on PnL if available, otherwise assume OPEN or simple import
            let status: TradeStatus = 'OPEN';
            if (realizedPnL > 0) status = 'WIN';
            if (realizedPnL < 0) status = 'LOSS';
            if (realizedPnL === 0 && quantity === 0) status = 'BE';

            const trade: Trade = {
                id: generateId(),
                symbol: symbol,
                type: type,
                entryPrice: price, // Simplification: Using trade price as entry
                exitPrice: price,  // Simplification: Needs manual adjustment for open trades
                quantity: Math.abs(quantity),
                entryDate: formattedDate,
                exitDate: formattedDate,
                status: status,
                pnl: realizedPnL, // This will be 0 for open positions or if PnL not explicitly provided
                fee: Math.abs(comm),
                setup: 'Imported',
                mistakes: [],
                notes: `Imported from IBKR Flex Query.\nTime: ${timeStr}\nOrder ID: ${node.getAttribute("ibOrderID")}`
            };

            trades.push(trade);
        } catch (e) {
            console.warn("Failed to parse trade node:", e);
        }
    }

    return trades;
};