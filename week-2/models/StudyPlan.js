import mongoose from "mongoose";

const studyPlanSchema = new mongoose.Schema(
  {
    studentName: { type: String, required: true, trim: true },
    goal: { type: String, required: true, trim: true },
    hoursPerWeek: { type: Number, required: true, min: 1, max: 80 },
    currentLevel: { type: String, required: true, enum: ["beginner", "intermediate", "advanced"] },
    planText: { type: String, required: true },
  },
  { timestamps: true }
);

export const StudyPlan = mongoose.model("StudyPlan", studyPlanSchema);
