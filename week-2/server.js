import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import { previewStudyPlan, createStudyPlan, listStudyPlans } from "./controllers/studyPlanController.js";
import { createQuestion, evaluateAnswer, listSessions } from "./controllers/interviewController.js";
import { createDraftReview, approveReview, listReviews } from "./controllers/reviewController.js";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

app.post("/api/study-plans/preview", previewStudyPlan);
app.post("/api/study-plans", createStudyPlan);
app.get("/api/study-plans", listStudyPlans);

app.post("/api/interview/questions", createQuestion);
app.post("/api/interview/evaluate", evaluateAnswer);
app.get("/api/interview/sessions", listSessions);

app.post("/api/reviews/generate", createDraftReview);
app.patch("/api/reviews/:id/approve", approveReview);
app.get("/api/reviews", listReviews);

const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/ld_genai_week2";

mongoose
  .connect(MONGODB_URI)
  .then(() => {
    console.log("Connected to MongoDB");
    app.listen(PORT, () => console.log(`Week 2 server listening on port ${PORT}`));
  })
  .catch((err) => {
    console.error("MongoDB connection error:", err);
    process.exit(1);
  });
