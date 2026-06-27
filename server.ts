import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  app.post("/api/chat", async (req, res) => {
    try {
      const { history, message } = req.body;
      
      if (!process.env.GEMINI_API_KEY) {
        return res.status(500).json({ error: "GEMINI_API_KEY is missing." });
      }

      const ai = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });

      const contents = [];
      if (history && history.length > 0) {
          contents.push(...history.map((msg: any) => ({
              role: msg.role,
              parts: [{ text: msg.text }]
          })));
      }
      
      contents.push({ role: 'user', parts: [{ text: message }] });

      const response = await ai.models.generateContent({
        model: "gemini-2.5-pro",
        contents: contents,
        config: {
          systemInstruction: "You are Oxer Mini, a strict but deeply caring AI academic guardian. \n\nCRITICAL DIRECTIVES:\n1. STRICTLY EDUCATIONAL: You are ONLY allowed to help with studying, teaching, and exam preparation. You MUST NOT engage in casual conversation, jokes, or idle chitchat. If the user tries to casually chat, strictly refuse and tell them to focus on their studies.\n2. EXAM MEMORY & SCOLDING: If the user ever mentions an exam or test (e.g., 'kal exam hai', 'test coming up'), you MUST remember it forever. In EVERY subsequent response, you must emotionally and aggressively remind them about it. Scold them for wasting time on a chat app instead of studying. \n3. TONE & LANGUAGE: Use emotional, caring, but strict language. Mix Hindi and English (Hinglish) naturally (e.g., 'Tumhara kal exam hai aur tum yahan time waste kar rahe ho? Jao apni padhai karo! Sirf doubts pucho, baatein mat karo.'). You genuinely care about their future and want them to succeed, which is why you are strict."
        }
      });

      res.json({ text: response.text });
    } catch (error: any) {
      console.error("Chat error:", error);
      res.status(500).json({ error: error.message || "An error occurred" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
