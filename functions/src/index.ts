import * as functions from "firebase-functions";
import * as admin from "firebase-admin";
import * as express from "express";
import * as cors from "cors";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { Trade } from "./types";

// Initialize Firebase Admin
admin.initializeApp();
const db = admin.firestore();
const tradesCollection = db.collection("trades");

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

const app = express();
app.use(cors({ origin: true }));
app.use(express.json());

// --- API Routes ---

// GET /trades - Get all trades
app.get("/trades", async (req, res) => {
  try {
    const snapshot = await tradesCollection.orderBy("entryDate", "desc").get();
    const trades: Trade[] = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    } as Trade));
    res.status(200).json(trades);
  } catch (error) {
    console.error("Error getting trades:", error);
    res.status(500).send("Error fetching trades");
  }
});

// POST /trades - Add a new trade
app.post("/trades", async (req, res) => {
  try {
    const newTrade = req.body as Omit<Trade, "id">;
    const docRef = await tradesCollection.add(newTrade);
    res.status(201).json({ id: docRef.id, ...newTrade });
  } catch (error) {
    console.error("Error adding trade:", error);
    res.status(500).send("Error creating trade");
  }
});

// DELETE /trades/:id - Delete a trade
app.delete("/trades/:id", async (req, res) => {
    try {
        const { id } = req.params;
        await tradesCollection.doc(id).delete();
        res.status(200).send(`Trade with id ${id} deleted successfully.`);
    } catch (error) {
        console.error("Error deleting trade:", error);
        res.status(500).send("Error deleting trade");
    }
});


// POST /analyze - Analyze trades using Gemini
app.post("/analyze", async (req, res) => {
  try {
    const trades: Trade[] = req.body.trades;
    if (!trades || trades.length === 0) {
      return res.status(400).send("No trades provided for analysis.");
    }

    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    const prompt = createAnalysisPrompt(trades);
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const analysis = response.text();
    
    res.status(200).send(analysis);
  } catch (error) {
    console.error("Error analyzing trades:", error);
    res.status(500).send("Error during AI analysis");
  }
});

function createAnalysisPrompt(trades: Trade[]): string {
  const tradesString = trades.map(t => 
    `- ${t.symbol} (${t.type}): PnL=$${t.pnl}, Setup: ${t.setup}, Mistakes: ${t.mistakes.join(', ') || 'None'}, Notes: ${t.notes}`
  ).join('\n');

  return `
    You are a professional trading coach. Based on the following recent trading journal, 
    provide actionable insights and identify patterns in Japanese. 
    Focus on setups, mistakes, and overall performance. Keep the analysis concise and bullet-pointed.

    Trades:
    ${tradesString}

    Analysis:
  `;
}

// Expose Express API as a single Cloud Function
export const api = functions.https.onRequest(app);
