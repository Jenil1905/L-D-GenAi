import { StudyPlan } from "../models/StudyPlan.js";
import { generateStudyPlan } from "../services/aiService.js";

const VALID_LEVELS = ["beginner", "intermediate", "advanced"];

function validateStudyInput(body) {
  const { studentName, goal, hoursPerWeek, currentLevel } = body ?? {};
  if (
    typeof studentName !== "string" || !studentName.trim() ||
    typeof goal !== "string" || !goal.trim() ||
    typeof hoursPerWeek !== "number" || hoursPerWeek < 1 || hoursPerWeek > 80 ||
    typeof currentLevel !== "string" || !VALID_LEVELS.includes(currentLevel.toLowerCase())
  ) {
    return null;
  }
  return {
    studentName: studentName.trim(),
    goal: goal.trim(),
    hoursPerWeek,
    currentLevel: currentLevel.toLowerCase(),
  };
}

export async function previewStudyPlan(req, res) {
  const input = validateStudyInput(req.body);
  if (!input) {
    return res.status(400).json({ error: "Invalid study plan parameters." });
  }
  try {
    const planText = await generateStudyPlan(input);
    return res.status(200).json({ ...input, planText });
  } catch (err) {
    console.error("Study plan preview error:", err);
    return res.status(502).json({ error: "Failed to generate study plan preview." });
  }
}

export async function createStudyPlan(req, res) {
  const input = validateStudyInput(req.body);
  const { planText } = req.body ?? {};
  if (!input || typeof planText !== "string" || !planText.trim()) {
    return res.status(400).json({ error: "Invalid study plan payload." });
  }
  try {
    const saved = await StudyPlan.create({ ...input, planText: planText.trim() });
    return res.status(201).json(saved);
  } catch (err) {
    console.error("Save study plan error:", err);
    return res.status(500).json({ error: "Failed to save study plan." });
  }
}

export async function listStudyPlans(_req, res) {
  try {
    const plans = await StudyPlan.find().sort({ createdAt: -1 });
    return res.status(200).json(plans);
  } catch (err) {
    console.error("List study plans error:", err);
    return res.status(500).json({ error: "Failed to fetch study plans." });
  }
}
