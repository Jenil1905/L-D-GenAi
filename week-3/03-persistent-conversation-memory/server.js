import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { AIMessage, HumanMessage, SystemMessage } from "@langchain/core/messages";
import { Conversation } from "./models/Conversation.js";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const ID_REGEX = /^[a-zA-Z0-9_-]{1,100}$/;
const SYSTEM_PROMPT =
  "You are a helpful AI assistant. Use the persisted conversation history to maintain context across turns.";

const model = new ChatGoogleGenerativeAI({
  apiKey: process.env.GEMINI_API_KEY,
  model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
});

app.post("/api/chat", async (req, res) => {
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
    const existing = await Conversation.findOne({ conversationId });
    const history = existing?.messages ?? [];

    const modelMessages = [
      new SystemMessage(SYSTEM_PROMPT),
      ...history.map((m) =>
        m.role === "user" ? new HumanMessage(m.content) : new AIMessage(m.content)
      ),
      new HumanMessage(prompt.trim()),
    ];

    const aiMsg = await model.invoke(modelMessages);
    const reply = typeof aiMsg?.content === "string" ? aiMsg.content.trim() : "";
    if (!reply) {
      return res.status(502).json({ error: "Empty response from AI model." });
    }

    const updated = await Conversation.findOneAndUpdate(
      { conversationId },
      {
        $setOnInsert: { title: prompt.trim().slice(0, 40) },
        $push: {
          messages: {
            $each: [
              { role: "user", content: prompt.trim() },
              { role: "assistant", content: reply },
            ],
          },
        },
      },
      { upsert: true, new: true }
    );

    return res.status(200).json({
      conversationId: updated.conversationId,
      response: reply,
      messageCount: updated.messages.length,
    });
  } catch (err) {
    console.error("Persistent chat error:", err);
    return res.status(502).json({ error: "Failed to process chat request." });
  }
});

app.get("/api/conversations", async (_req, res) => {
  try {
    const list = await Conversation.find({}, { conversationId: 1, title: 1, updatedAt: 1 }).sort({
      updatedAt: -1,
    });
    return res.status(200).json(list);
  } catch (err) {
    console.error("List conversations error:", err);
    return res.status(500).json({ error: "Failed to fetch conversations." });
  }
});

app.get("/api/conversations/:id", async (req, res) => {
  const { id } = req.params;
  if (!ID_REGEX.test(id)) {
    return res.status(400).json({ error: "Invalid conversationId." });
  }
  try {
    const conv = await Conversation.findOne({ conversationId: id });
    if (!conv) {
      return res.status(404).json({ error: "Conversation not found." });
    }
    return res.status(200).json(conv);
  } catch (err) {
    console.error("Get conversation error:", err);
    return res.status(500).json({ error: "Failed to fetch conversation." });
  }
});

const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/ld_genai_week3";

mongoose
  .connect(MONGODB_URI)
  .then(() => {
    console.log("Connected to MongoDB");
    app.listen(PORT, () => console.log(`03-persistent-conversation-memory listening on port ${PORT}`));
  })
  .catch((err) => {
    console.error("MongoDB connection error:", err);
    process.exit(1);
  });
