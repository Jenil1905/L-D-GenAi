import express from "express";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
app.use(express.json());

const SUPPORTED_TONES = ["professional", "empathetic", "concise", "friendly"];

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";

app.post("/support/reply", async (req, res) => {
  const { customerName, complaint, tone } = req.body ?? {};

  if (
    typeof customerName !== "string" ||
    !customerName.trim() ||
    typeof complaint !== "string" ||
    !complaint.trim() ||
    typeof tone !== "string" ||
    !SUPPORTED_TONES.includes(tone.trim().toLowerCase())
  ) {
    return res.status(400).json({
      error:
        "Invalid input. Provide non-empty customerName, complaint, and a supported tone (professional, empathetic, concise, friendly).",
    });
  }

  try {
    const prompt = `You are a customer support assistant.
Company Policies:
- Damaged products are eligible for replacement after verification (require order details and photographs).
- Refunds are processed within 5-7 business days after inspection.
- Polite, clear, and helpful communication is mandatory.

Customer Name: ${customerName.trim()}
Complaint: ${complaint.trim()}
Requested Tone: ${tone.trim().toLowerCase()}

Write a helpful support reply following the company policies and requested tone.`;

    const result = await ai.models.generateContent({
      model: MODEL,
      contents: prompt,
    });

    const text = result?.text?.trim();
    if (!text) {
      return res.status(502).json({ error: "Empty response from AI model." });
    }

    return res.status(200).json({ response: text });
  } catch (err) {
    console.error("Support reply error:", err);
    return res.status(502).json({ error: "Failed to generate support reply." });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`01-customer-support listening on port ${PORT}`);
});
