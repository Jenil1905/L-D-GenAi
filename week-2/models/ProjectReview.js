import mongoose from "mongoose";

const projectReviewSchema = new mongoose.Schema(
  {
    studentName: { type: String, required: true, trim: true },
    projectTitle: { type: String, required: true, trim: true },
    submissionSummary: { type: String, required: true },
    aiDraftReview: { type: String, required: true },
    status: { type: String, enum: ["pending_approval", "approved", "changes_requested"], default: "pending_approval" },
    reviewerNotes: { type: String, default: "" },
  },
  { timestamps: true }
);

export const ProjectReview = mongoose.model("ProjectReview", projectReviewSchema);
