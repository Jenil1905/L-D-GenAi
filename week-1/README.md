# Week 1 — AI Engineering Assignments

Six independent Express backend applications covering Gemini SDK, LangChain, Tavily search, and custom tool-calling agents.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and fill in your API keys:
   ```bash
   cp .env.example .env
   ```

## Assignments & Endpoints

| # | Assignment | Run Command | Endpoint |
| --- | --- | --- | --- |
| 01 | AI Customer Support Assistant | `npm run start:01` | `POST /support/reply` |
| 02 | AI Interview Feedback System | `npm run start:02` | `POST /interview/evaluate` |
| 03 | AI Career Research Assistant | `npm run start:03` | `POST /career/analyze` |
| 04 | AI University Helpdesk Agent | `npm run start:04` | `POST /helpdesk/chat` |
| 05 | AI Smart Expense Assistant | `npm run start:05` | `POST /expenses/chat` |
| 06 | AI Shopping Advisor | `npm run start:06` | `POST /shopping/chat` |
