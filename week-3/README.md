# Week 3 — Conversation Memory Assignments

Three progressive assignments on conversation memory from scratch, session isolation, and MongoDB persistence:

1. **01-memory-enabled-tutor**: In-memory `Map` + `Array` conversation history (`POST /tutor/chat`, `GET /tutor/history/:conversationId`).
2. **02-multi-chat-frontend**: Multi-conversation React chat UI with UUIDs, conversation switching, and New Chat.
3. **03-persistent-conversation-memory**: MongoDB/Mongoose persistent conversation history (`POST /api/chat`, `GET /api/conversations`, `GET /api/conversations/:id`).

## Setup

```bash
npm install
cp .env.example .env
npm run start:01   # or npm run start:03
```

## Known Limitations
- In-memory `Map` (01) is cleared on server restart.
- `conversationId` partitions history but is not authentication/authorization.
- Concurrent turns on the same `conversationId` are not locked.
- Unbounded history growth may eventually exceed model context limits.
