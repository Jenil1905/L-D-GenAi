import express from "express";
import dotenv from "dotenv";
import { z } from "zod";
import { tool } from "@langchain/core/tools";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { createReactAgent } from "@langchain/langgraph/prebuilt";

dotenv.config();

const app = express();
app.use(express.json());

const UNIVERSITY_KB = {
  exams: "End-semester exams run from May 10 to May 24. Hall tickets are issued 7 days prior on the student portal.",
  library: "Central Library is open Mon-Sat 8:00 AM to 10:00 PM, Sun 10:00 AM to 6:00 PM. Max 4 books for 14 days.",
  hostel: "Hostel curfew is 10:30 PM. Mess timings: Breakfast 7:30-9:30 AM, Lunch 12:30-2:30 PM, Dinner 7:30-9:30 PM.",
  fees: "Semester tuition fees are due by the 15th of the first month of the semester. Late fee is INR 500 per week.",
  scholarships: "Merit scholarships cover up to 50% tuition for students with CGPA >= 8.5. Apply via the Dean of Students office.",
  placements: "Campus placement registration opens in August for final-year students. Minimum 7.0 CGPA required for most drives.",
};

function lookupUniversityPolicy(topic) {
  const key = topic.trim().toLowerCase();
  if (UNIVERSITY_KB[key]) {
    return UNIVERSITY_KB[key];
  }
  const match = Object.entries(UNIVERSITY_KB).find(
    ([k, v]) => k.includes(key) || v.toLowerCase().includes(key)
  );
  return match
    ? match[1]
    : `No specific policy found for "${topic}". Available topics: ${Object.keys(UNIVERSITY_KB).join(", ")}.`;
}

const universityLookupTool = tool(
  async ({ topic }) => {
    console.log(`[Tool] lookup_university_policy called with topic="${topic}"`);
    return lookupUniversityPolicy(topic);
  },
  {
    name: "lookup_university_policy",
    description:
      "Look up official university policies on exams, library, hostel, fees, scholarships, or placements.",
    schema: z.object({
      topic: z.string().describe("The university policy topic to look up"),
    }),
  }
);

const model = new ChatGoogleGenerativeAI({
  apiKey: process.env.GEMINI_API_KEY,
  model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
});

const agent = createReactAgent({
  llm: model,
  tools: [universityLookupTool],
});

function extractFinalText(result) {
  const messages = result?.messages;
  if (!Array.isArray(messages) || messages.length === 0) return "";
  for (let i = messages.length - 1; i >= 0; i--) {
    const msg = messages[i];
    if (msg?._getType?.() === "ai" || msg?.constructor?.name === "AIMessage") {
      if (typeof msg.content === "string" && msg.content.trim()) {
        return msg.content.trim();
      }
    }
  }
  return "";
}

app.post("/helpdesk/chat", async (req, res) => {
  const { message } = req.body ?? {};

  if (typeof message !== "string" || !message.trim()) {
    return res.status(400).json({
      error: "Invalid input. Provide a non-empty message string.",
    });
  }

  try {
    const result = await agent.invoke({
      messages: [
        {
          role: "system",
          content:
            "You are a helpful University Helpdesk Agent. Use lookup_university_policy to answer student questions accurately.",
        },
        { role: "user", content: message.trim() },
      ],
    });

    const text = extractFinalText(result);
    if (!text) {
      return res.status(502).json({ error: "Empty response from AI agent." });
    }

    return res.status(200).json({ response: text });
  } catch (err) {
    console.error("Helpdesk chat error:", err);
    return res.status(502).json({ error: "Failed to process helpdesk query." });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`04-university-helpdesk listening on port ${PORT}`);
});
