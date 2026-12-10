import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { getChatModel } from "../config/gemini.js";

async function invokePrompt(systemPrompt, userPrompt) {
  const model = getChatModel();
  const res = await model.invoke([
    new SystemMessage(systemPrompt),
    new HumanMessage(userPrompt),
  ]);
  const text = typeof res?.content === "string" ? res.content.trim() : "";
  if (!text) {
    throw new Error("Empty AI response");
  }
  return text;
}

export async function generateStudyPlan({ studentName, goal, hoursPerWeek, currentLevel }) {
  return invokePrompt(
    "You are an academic mentor. Create a structured, realistic weekly study plan tailored to the student's level and available hours.",
    `Student: ${studentName}\nGoal: ${goal}\nCurrent Level: ${currentLevel}\nAvailable Hours/Week: ${hoursPerWeek}`
  );
}

export async function generateInterviewQuestion({ role, topic, difficulty }) {
  return invokePrompt(
    "You are a technical interviewer. Generate one clear, practical interview question matching the role, topic, and difficulty.",
    `Role: ${role}\nTopic: ${topic}\nDifficulty: ${difficulty}`
  );
}

export async function evaluateInterviewAnswer({ role, topic, difficulty, question, candidateAnswer }) {
  return invokePrompt(
    "You are a technical interviewer. Evaluate the candidate's answer with Score (out of 10), Strengths, Missing Concepts, and Improved Answer.",
    `Role: ${role}\nTopic: ${topic}\nDifficulty: ${difficulty}\nQuestion: ${question}\nCandidate Answer: ${candidateAnswer}`
  );
}

export async function generateProjectReview({ studentName, projectTitle, submissionSummary, rubric }) {
  return invokePrompt(
    "You are a senior engineering reviewer. Evaluate the project submission strictly against the provided rubric and highlight strengths, gaps, and a suggested score.",
    `Student: ${studentName}\nProject: ${projectTitle}\nRubric: ${rubric}\nSubmission Summary: ${submissionSummary}`
  );
}
