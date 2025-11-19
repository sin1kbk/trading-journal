import { Trade } from "../types";

// NOTE: In a real application, this would be a server-side proxy.
// Browsers cannot directly make cross-origin requests to IBKR Flex Query servers securely.
// This service mocks the experience of retrieving and parsing the XML data.

const generateId = () => {
    return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
};

export const fetchIBKRFlexQuery = async (token: string, queryId: string): Promise<Trade[]> => {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            try {
                // Simulate "Parsing" logic with mock data generated based on the current date
                const today = new Date();
                const yesterday = new Date(today);
                yesterday.setDate(yesterday.getDate() - 1);
                const twoDaysAgo = new Date(today);
                twoDaysAgo.setDate(twoDaysAgo.getDate() - 2);

                const formatDate = (d: Date) => d.toISOString().split('T')[0];

                const mockNewTrades: Trade[] = [
                    {
                        id: generateId(),
                        symbol: 'AAPL',
                        type: 'LONG',
                        entryPrice: 175.50,
                        exitPrice: 178.20,
                        quantity: 50,
                        entryDate: formatDate(today),
                        exitDate: formatDate(today),
                        status: 'WIN',
                        pnl: 135,
                        fee: 1,
                        setup: 'Trend Follow',
                        mistakes: [],
                        notes: 'IBKR Flex Query Auto-Import'
                    },
                    {
                        id: generateId(),
                        symbol: 'ES=F',
                        type: 'SHORT',
                        entryPrice: 5200.25,
                        exitPrice: 5190.00,
                        quantity: 1,
                        entryDate: formatDate(yesterday),
                        exitDate: formatDate(yesterday),
                        status: 'WIN',
                        pnl: 512.50,
                        fee: 2.50,
                        setup: 'Reversal',
                        mistakes: [],
                        notes: 'IBKR Flex Query Auto-Import'
                    },
                    {
                        id: generateId(),
                        symbol: 'NVDA',
                        type: 'LONG',
                        entryPrice: 890,
                        exitPrice: 885,
                        quantity: 10,
                        entryDate: formatDate(twoDaysAgo),
                        exitDate: formatDate(twoDaysAgo),
                        status: 'LOSS',
                        pnl: -50,
                        fee: 1,
                        setup: 'Breakout',
                        mistakes: ['Early Exit'],
                        notes: 'IBKR Flex Query Auto-Import'
                    }
                ];
                resolve(mockNewTrades);
            } catch (e) {
                console.error("Error generating mock trades:", e);
                reject(e);
            }
        }, 1500); // Simulate network delay
    });
};