import express from "express";
import dotenv from "dotenv";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";

dotenv.config();

const app = express();
app.use(express.json());

const model = new ChatGoogleGenerativeAI({
  apiKey: process.env.GEMINI_API_KEY,
  model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
});

app.post("/interview/evaluate", async (req, res) => {
  const { topic, difficulty, question, candidateAnswer } = req.body ?? {};

  if (
    typeof topic !== "string" ||
    !topic.trim() ||
    typeof difficulty !== "string" ||
    !difficulty.trim() ||
    typeof question !== "string" ||
    !question.trim() ||
    typeof candidateAnswer !== "string" ||
    !candidateAnswer.trim()
  ) {
    return res.status(400).json({
      error:
        "Invalid input. Provide non-empty strings for topic, difficulty, question, and candidateAnswer.",
    });
  }

  try {
    const systemPrompt = `You are an expert technical interviewer. Evaluate the candidate's answer using this rubric:
- Score: X/10
- Verdict: (Correct / Partially correct / Incorrect)
- Strengths: What the candidate got right
- Missing concepts: Key concepts omitted
- Improved answer: A concise, accurate model answer
- Follow-up: One relevant follow-up question`;

    const userPrompt = `Topic: ${topic.trim()}
Difficulty: ${difficulty.trim()}
Question: ${question.trim()}
Candidate Answer: ${candidateAnswer.trim()}`;

    const aiMsg = await model.invoke([
      new SystemMessage(systemPrompt),
      new HumanMessage(userPrompt),
    ]);

    const text =
      typeof aiMsg?.content === "string" ? aiMsg.content.trim() : "";
    if (!text) {
      return res.status(502).json({ error: "Empty response from AI model." });
    }

    return res.status(200).json({ response: text });
  } catch (err) {
    console.error("Interview evaluation error:", err);
    return res.status(502).json({ error: "Failed to evaluate answer." });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`02-interview-evaluator listening on port ${PORT}`);
});
