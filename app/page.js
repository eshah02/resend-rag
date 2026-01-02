"use client";
import { useState } from "react";

export default function Page() {
  const [input, setInput] = useState("");
  const [reply, setReply] = useState("");
  const [loading, setLoading] = useState(false);

  async function send() {
  if (!input.trim() || loading) return;
  
  setLoading(true);
  setReply(""); 

  try {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: input }),
    });

    const data = await res.json();
    console.log("API response:", data); 
    setReply(data.text || "No response received.");
  } catch (err) {
    setReply("Error: Could not connect to the server.");
  } finally {
    setLoading(false);
  }
}

  return (
    <main className="container">
      <h2>Resend RAG Chat</h2>

      <div className="chat-box">
        {reply && (
          <div className="message ai-message">
            <strong>Assistant:</strong>
            <p>{reply}</p>
          </div>
        )}
      </div>

      <div className="input-group">
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="Ask about Resend documentation..."
          onKeyDown={(e) => e.key === 'Enter' && send()}
        />
        <button onClick={send} disabled={loading}>
          {loading ? "Thinking..." : "Ask"}
        </button>
      </div>
    </main>
  );
}