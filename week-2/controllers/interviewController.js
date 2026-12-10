import { InterviewSession } from "../models/InterviewSession.js";
import { generateInterviewQuestion, evaluateInterviewAnswer } from "../services/aiService.js";

const VALID_DIFFICULTIES = ["easy", "medium", "hard"];

export async function createQuestion(req, res) {
  const { role, topic, difficulty } = req.body ?? {};
  if (
    typeof role !== "string" || !role.trim() ||
    typeof topic !== "string" || !topic.trim() ||
    typeof difficulty !== "string" || !VALID_DIFFICULTIES.includes(difficulty.toLowerCase())
  ) {
    return res.status(400).json({ error: "Provide valid role, topic, and difficulty (easy, medium, hard)." });
  }

  try {
    const question = await generateInterviewQuestion({
      role: role.trim(),
      topic: topic.trim(),
      difficulty: difficulty.toLowerCase(),
    });
    const session = await InterviewSession.create({
      role: role.trim(),
      topic: topic.trim(),
      difficulty: difficulty.toLowerCase(),
      question,
    });
    return res.status(201).json(session);
  } catch (err) {
    console.error("Generate question error:", err);
    return res.status(502).json({ error: "Failed to generate interview question." });
  }
}

export async function evaluateAnswer(req, res) {
  const { sessionId, candidateAnswer } = req.body ?? {};
  if (
    typeof sessionId !== "string" || !sessionId.trim() ||
    typeof candidateAnswer !== "string" || !candidateAnswer.trim()
  ) {
    return res.status(400).json({ error: "Provide valid sessionId and non-empty candidateAnswer." });
  }

  try {
    const session = await InterviewSession.findById(sessionId.trim());
    if (!session) {
      return res.status(404).json({ error: "Interview session not found." });
    }

    const feedback = await evaluateInterviewAnswer({
      role: session.role,
      topic: session.topic,
      difficulty: session.difficulty,
      question: session.question,
      candidateAnswer: candidateAnswer.trim(),
    });

    session.candidateAnswer = candidateAnswer.trim();
    session.feedback = feedback;
    await session.save();

    return res.status(200).json(session);
  } catch (err) {
    console.error("Evaluate answer error:", err);
    return res.status(502).json({ error: "Failed to evaluate answer." });
  }
}

export async function listSessions(_req, res) {
  try {
    const sessions = await InterviewSession.find().sort({ createdAt: -1 });
    return res.status(200).json(sessions);
  } catch (err) {
    console.error("List sessions error:", err);
    return res.status(500).json({ error: "Failed to fetch interview sessions." });
  }
}
