import { ChatGoogleGenerativeAI } from "@langchain/google-genai";

export function getChatModel() {
  return new ChatGoogleGenerativeAI({
    apiKey: process.env.GEMINI_API_KEY,
    model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
  });
}
