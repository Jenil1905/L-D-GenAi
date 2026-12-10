import express from "express";
import dotenv from "dotenv";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { AIMessage, HumanMessage, SystemMessage } from "@langchain/core/messages";

dotenv.config();

const app = express();
app.use(express.json());

const ID_REGEX = /^[a-zA-Z0-9_-]{1,100}$/;
const conversations = new Map();

const model = new ChatGoogleGenerativeAI({
  apiKey: process.env.GEMINI_API_KEY,
  model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
});

const SYSTEM_PROMPT =
  "You are a patient, clear coding tutor. Use the conversation history to maintain context, but answer the current question directly.";

app.post("/tutor/chat", async (req, res) => {
  const { conversationId, prompt } = req.body ?? {};

  if (
    typeof conversationId !== "string" ||
    !ID_REGEX.test(conversationId) ||
    typeof prompt !== "string" ||
    !prompt.trim()
  ) {
    return res.status(400).json({
      error: "Provide a valid conversationId (1-100 alphanumeric/hyphen/underscore) and non-empty prompt.",
    });
  }

  try {
    const history = conversations.get(conversationId) ?? [];
    const messages = [
      new SystemMessage(SYSTEM_PROMPT),
      ...history.map((m) =>
        m.role === "user" ? new HumanMessage(m.content) : new AIMessage(m.content)
      ),
      new HumanMessage(prompt.trim()),
    ];

    const aiMsg = await model.invoke(messages);
    const reply = typeof aiMsg?.content === "string" ? aiMsg.content.trim() : "";
    if (!reply) {
      return res.status(502).json({ error: "Empty response from AI model." });
    }

    const updatedHistory = [
      ...history,
      { role: "user", content: prompt.trim() },
      { role: "assistant", content: reply },
    ];
    conversations.set(conversationId, updatedHistory);

    return res.status(200).json({ conversationId, response: reply, turnCount: updatedHistory.length / 2 });
  } catch (err) {
    console.error("Tutor chat error:", err);
    return res.status(502).json({ error: "Failed to generate tutor response." });
  }
});

app.get("/tutor/history/:conversationId", (req, res) => {
  const { conversationId } = req.params;
  if (!ID_REGEX.test(conversationId)) {
    return res.status(400).json({ error: "Invalid conversationId." });
  }
  return res.status(200).json({
    conversationId,
    messages: conversations.get(conversationId) ?? [],
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`01-memory-enabled-tutor listening on port ${PORT}`);
});
