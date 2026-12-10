import React, { useState } from "react";

const API_BASE = "http://localhost:3000/api";

function createConversation() {
  return {
    id: crypto.randomUUID(),
    title: "New Chat",
    messages: [],
  };
}

export default function App() {
  const [conversations, setConversations] = useState([createConversation()]);
  const [activeId, setActiveId] = useState(conversations[0].id);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const activeConv = conversations.find((c) => c.id === activeId) || conversations[0];

  function handleNewChat() {
    const next = createConversation();
    setConversations((prev) => [next, ...prev]);
    setActiveId(next.id);
    setError("");
  }

  async function handleSend(e) {
    e.preventDefault();
    const prompt = input.trim();
    if (!prompt || loading) return;

    setLoading(true);
    setError("");
    setInput("");

    try {
      const res = await fetch(`${API_BASE}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ conversationId: activeConv.id, prompt }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Request failed");

      setConversations((prev) =>
        prev.map((c) =>
          c.id === activeConv.id
            ? {
                ...c,
                title: c.messages.length === 0 ? prompt.slice(0, 32) : c.title,
                messages: [
                  ...c.messages,
                  { role: "user", content: prompt },
                  { role: "assistant", content: data.response },
                ],
              }
            : c
        )
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ display: "flex", height: "100vh", fontFamily: "sans-serif" }}>
      <aside style={{ width: 240, borderRight: "1px solid #ddd", padding: 12 }}>
        <button onClick={handleNewChat} style={{ width: "100%", padding: 8, marginBottom: 12 }}>
          + New Chat
        </button>
        {conversations.map((c) => (
          <div
            key={c.id}
            onClick={() => setActiveId(c.id)}
            style={{
              padding: 8,
              cursor: "pointer",
              background: c.id === activeConv.id ? "#eef" : "transparent",
              borderRadius: 4,
              marginBottom: 4,
            }}
          >
            {c.title}
          </div>
        ))}
      </aside>
      <main style={{ flex: 1, display: "flex", flexDirection: "column", padding: 16 }}>
        <div style={{ flex: 1, overflowY: "auto", marginBottom: 12 }}>
          {activeConv.messages.map((m, idx) => (
            <div key={idx} style={{ marginBottom: 10 }}>
              <strong>{m.role === "user" ? "You" : "AI"}:</strong> {m.content}
            </div>
          ))}
        </div>
        {error && <div style={{ color: "red", marginBottom: 8 }}>{error}</div>}
        <form onSubmit={handleSend} style={{ display: "flex", gap: 8 }}>
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask a question..."
            style={{ flex: 1, padding: 8 }}
          />
          <button type="submit" disabled={loading}>
            {loading ? "Sending..." : "Send"}
          </button>
        </form>
      </main>
    </div>
  );
}
