import mongoose from "mongoose";

const interviewSessionSchema = new mongoose.Schema(
  {
    role: { type: String, required: true, trim: true },
    topic: { type: String, required: true, trim: true },
    difficulty: { type: String, required: true, enum: ["easy", "medium", "hard"] },
    question: { type: String, required: true },
    candidateAnswer: { type: String, default: "" },
    feedback: { type: String, default: "" },
  },
  { timestamps: true }
);

export const InterviewSession = mongoose.model("InterviewSession", interviewSessionSchema);
