# Week 2 — MERN AI Engineering Assignments

Three progressive practical assignments integrating LangChain Gemini into Express + MongoDB/Mongoose:
1. **01 — Personalized AI Study Plan Generator**: Dynamic prompts, AI preview, and MongoDB persistence.
2. **02 — AI Interview Preparation Workspace**: Question generation, answer evaluation, and saved session context.
3. **03 — AI Project Submission Review Dashboard**: Rubric-grounded AI review generation and human approval workflow.

## Setup

```bash
npm install
cp .env.example .env
npm start
```

## API Endpoints

### 01. Study Plan Generator
- `POST /api/study-plans/preview` — Generate an AI study plan preview
- `POST /api/study-plans` — Save a study plan to MongoDB
- `GET /api/study-plans` — List saved study plans

### 02. Interview Preparation
- `POST /api/interview/questions` — Generate role/topic-specific interview questions
- `POST /api/interview/evaluate` — Evaluate candidate answer and persist session
- `GET /api/interview/sessions` — List saved interview sessions

### 03. Project Submission Reviewer
- `POST /api/reviews/generate` — Generate a rubric-grounded AI review draft
- `PATCH /api/reviews/:id/approve` — Human-in-the-loop approval/override
- `GET /api/reviews` — List project reviews
