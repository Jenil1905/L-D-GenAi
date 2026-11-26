import express from "express";
import dotenv from "dotenv";
import { z } from "zod";
import { tool } from "@langchain/core/tools";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { createReactAgent } from "@langchain/langgraph/prebuilt";

dotenv.config();

const app = express();
app.use(express.json());

const EXPENSES = [
  { id: 1, category: "food", amount: 450, date: "2026-11-01", note: "Lunch" },
  { id: 2, category: "transport", amount: 180, date: "2026-11-02", note: "Metro" },
  { id: 3, category: "food", amount: 1200, date: "2026-11-05", note: "Groceries" },
  { id: 4, category: "utilities", amount: 2100, date: "2026-11-07", note: "Electricity" },
  { id: 5, category: "entertainment", amount: 650, date: "2026-11-10", note: "Movie" },
  { id: 6, category: "transport", amount: 320, date: "2026-11-12", note: "Cab" },
];

const MONTHLY_BUDGET = 6000;

const getTotalSpendTool = tool(
  async () => {
    console.log("[Tool] get_total_spend called");
    const total = EXPENSES.reduce((sum, e) => sum + e.amount, 0);
    return JSON.stringify({ totalSpend: total, currency: "INR", count: EXPENSES.length });
  },
  {
    name: "get_total_spend",
    description: "Calculate the total amount spent across all recorded expenses.",
    schema: z.object({}),
  }
);

const getSpendByCategoryTool = tool(
  async ({ category }) => {
    console.log(`[Tool] get_spend_by_category called with category="${category}"`);
    const filtered = EXPENSES.filter(
      (e) => e.category.toLowerCase() === category.trim().toLowerCase()
    );
    const total = filtered.reduce((sum, e) => sum + e.amount, 0);
    return JSON.stringify({ category, total, items: filtered });
  },
  {
    name: "get_spend_by_category",
    description: "Get total spend and itemized list for a specific expense category.",
    schema: z.object({
      category: z.string().describe("Expense category (e.g. food, transport, utilities, entertainment)"),
    }),
  }
);

const getBudgetStatusTool = tool(
  async () => {
    console.log("[Tool] get_budget_status called");
    const total = EXPENSES.reduce((sum, e) => sum + e.amount, 0);
    const remaining = MONTHLY_BUDGET - total;
    return JSON.stringify({
      monthlyBudget: MONTHLY_BUDGET,
      totalSpend: total,
      remaining,
      overBudget: remaining < 0,
    });
  },
  {
    name: "get_budget_status",
    description: "Check remaining monthly budget and whether spending is within budget.",
    schema: z.object({}),
  }
);

const getTopCategoryTool = tool(
  async () => {
    console.log("[Tool] get_top_category called");
    const totals = {};
    for (const e of EXPENSES) {
      totals[e.category] = (totals[e.category] || 0) + e.amount;
    }
    const sorted = Object.entries(totals).sort((a, b) => b[1] - a[1]);
    return JSON.stringify({
      topCategory: sorted[0]?.[0] ?? null,
      amount: sorted[0]?.[1] ?? 0,
      breakdown: totals,
    });
  },
  {
    name: "get_top_category",
    description: "Find the highest-spending expense category and full category breakdown.",
    schema: z.object({}),
  }
);

const model = new ChatGoogleGenerativeAI({
  apiKey: process.env.GEMINI_API_KEY,
  model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
});

const agent = createReactAgent({
  llm: model,
  tools: [
    getTotalSpendTool,
    getSpendByCategoryTool,
    getBudgetStatusTool,
    getTopCategoryTool,
  ],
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

app.post("/expenses/chat", async (req, res) => {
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
            "You are an AI Smart Expense Assistant. Always use the provided expense tools to compute exact figures before answering.",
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
    console.error("Expenses chat error:", err);
    return res.status(502).json({ error: "Failed to process expense query." });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`05-expense-assistant listening on port ${PORT}`);
});
