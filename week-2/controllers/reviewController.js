import { ProjectReview } from "../models/ProjectReview.js";
import { generateProjectReview } from "../services/aiService.js";

const DEFAULT_RUBRIC = "Core Functionality (30), AI Integration (25), Grounding (20), Validation & Error Handling (15), Code Quality (10)";

export async function createDraftReview(req, res) {
  const { studentName, projectTitle, submissionSummary, rubric } = req.body ?? {};
  if (
    typeof studentName !== "string" || !studentName.trim() ||
    typeof projectTitle !== "string" || !projectTitle.trim() ||
    typeof submissionSummary !== "string" || !submissionSummary.trim()
  ) {
    return res.status(400).json({ error: "Provide studentName, projectTitle, and submissionSummary." });
  }

  try {
    const aiDraftReview = await generateProjectReview({
      studentName: studentName.trim(),
      projectTitle: projectTitle.trim(),
      submissionSummary: submissionSummary.trim(),
      rubric: typeof rubric === "string" && rubric.trim() ? rubric.trim() : DEFAULT_RUBRIC,
    });

    const review = await ProjectReview.create({
      studentName: studentName.trim(),
      projectTitle: projectTitle.trim(),
      submissionSummary: submissionSummary.trim(),
      aiDraftReview,
      status: "pending_approval",
    });

    return res.status(201).json(review);
  } catch (err) {
    console.error("Create draft review error:", err);
    return res.status(502).json({ error: "Failed to generate project review." });
  }
}

export async function approveReview(req, res) {
  const { id } = req.params;
  const { status, reviewerNotes } = req.body ?? {};
  if (!["approved", "changes_requested"].includes(status)) {
    return res.status(400).json({ error: "Status must be 'approved' or 'changes_requested'." });
  }

  try {
    const review = await ProjectReview.findByIdAndUpdate(
      id,
      { status, reviewerNotes: typeof reviewerNotes === "string" ? reviewerNotes.trim() : "" },
      { new: true }
    );
    if (!review) {
      return res.status(404).json({ error: "Review not found." });
    }
    return res.status(200).json(review);
  } catch (err) {
    console.error("Approve review error:", err);
    return res.status(500).json({ error: "Failed to update review status." });
  }
}

export async function listReviews(_req, res) {
  try {
    const reviews = await ProjectReview.find().sort({ createdAt: -1 });
    return res.status(200).json(reviews);
  } catch (err) {
    console.error("List reviews error:", err);
    return res.status(500).json({ error: "Failed to fetch reviews." });
  }
}
