import { useState, useRef, useEffect, KeyboardEvent } from "react";
import { sendMessage } from "./api";
import type { ChatMessage } from "./types";
import { useSurfaceManager } from "./a2ui/useSurfaceManager";
import { SurfaceRenderer } from "./a2ui/SurfaceRenderer";
import { ChatBubble } from "./components/ChatBubble";

let msgIdCounter = 0;
const nextId = () => String(++msgIdCounter);

function buildUserMessage(actionName: string, dataModel: Record<string, unknown>): string {
  const entries = Object.entries(dataModel).filter(([, v]) => v != null && v !== "");
  if (entries.length === 0) return actionName;
  if (entries.length === 1) return String(entries[0][1]);
  return entries.map(([k, v]) => `${k}: ${v}`).join(", ");
}

export default function App() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const { surfaces, dispatch } = useSurfaceManager();
  const threadRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (threadRef.current) {
      threadRef.current.scrollTop = threadRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const submitMessage = async (text: string, dataModel?: Record<string, unknown>) => {
    if (!text.trim() || loading) return;

    const userMsg: ChatMessage = { id: nextId(), role: "user", type: "text", content: text };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);
    inputRef.current?.focus();

    try {
      const response = await sendMessage(text, undefined, dataModel);

      if (response.type === "text") {
        setMessages((prev) => [
          ...prev,
          { id: nextId(), role: "bot", type: "text", content: response.content },
        ]);
      } else {
        dispatch(response.messages as A2UIEnvelope[]);
        setMessages((prev) => [
          ...prev,
          {
            id: nextId(),
            role: "bot",
            type: "surface",
            surfaceId: response.surfaceId,
            messages: response.messages as A2UIEnvelope[],
          },
        ]);
      }
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { id: nextId(), role: "bot", type: "text", content: "Sorry, something went wrong. Please try again." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSend = () => submitMessage(input);

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleSurfaceAction = (actionName: string, dataModel: Record<string, unknown>) => {
    submitMessage(buildUserMessage(actionName, dataModel), dataModel);
  };

  return (
    <div style={{ height: "100vh", display: "flex", flexDirection: "column", background: "#f3f4f6" }}>
      {/* Header */}
      <div
        style={{
          background: "#fff",
          borderBottom: "1px solid #e5e7eb",
          padding: "14px 20px",
          display: "flex",
          alignItems: "center",
          gap: 10,
        }}
      >
        <div
          style={{
            width: 36,
            height: 36,
            borderRadius: "50%",
            background: "#6366f1",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#fff",
            fontWeight: 700,
            fontSize: 14,
          }}
        >
          A
        </div>
        <div>
          <div style={{ fontWeight: 600, fontSize: 15 }}>Support Assistant</div>
          <div style={{ fontSize: 12, color: "#6b7280" }}>Powered by A2UI · v0.9.1</div>
        </div>
      </div>

      {/* Thread */}
      <div
        ref={threadRef}
        style={{
          flex: 1,
          overflowY: "auto",
          padding: "20px 16px",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {messages.length === 0 && (
          <div style={{ textAlign: "center", color: "#9ca3af", fontSize: 14, marginTop: 40 }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>💬</div>
            <div>Ask me anything about your order, products, shipping, or returns.</div>
          </div>
        )}

        {messages.map((msg) => {
          if (msg.type === "text") {
            return (
              <ChatBubble key={msg.id} role={msg.role}>
                {msg.content}
              </ChatBubble>
            );
          }

          // Surface message
          const surface = surfaces[msg.surfaceId];
          if (!surface) return null;

          return (
            <ChatBubble key={msg.id} role="bot">
              <SurfaceRenderer
                surface={surface}
                onServerAction={handleSurfaceAction}
              />
            </ChatBubble>
          );
        })}

        {loading && (
          <ChatBubble role="bot">
            <div style={{ display: "flex", gap: 4, alignItems: "center", padding: "4px 0" }}>
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  style={{
                    width: 6,
                    height: 6,
                    borderRadius: "50%",
                    background: "#6366f1",
                    animation: "bounce 1.2s infinite",
                    animationDelay: `${i * 0.2}s`,
                  }}
                />
              ))}
              <style>{`@keyframes bounce { 0%,80%,100%{transform:translateY(0)} 40%{transform:translateY(-6px)} }`}</style>
            </div>
          </ChatBubble>
        )}
      </div>

      {/* Input bar */}
      <div
        style={{
          background: "#fff",
          borderTop: "1px solid #e5e7eb",
          padding: "12px 16px",
          display: "flex",
          gap: 8,
        }}
      >
        <input
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type your message…"
          disabled={loading}
          style={{
            flex: 1,
            padding: "10px 14px",
            borderRadius: 24,
            border: "1px solid #d1d5db",
            fontSize: 14,
            outline: "none",
            background: loading ? "#f9fafb" : "#fff",
          }}
        />
        <button
          onClick={handleSend}
          disabled={loading || !input.trim()}
          style={{
            width: 40,
            height: 40,
            borderRadius: "50%",
            border: "none",
            background: loading || !input.trim() ? "#e5e7eb" : "#6366f1",
            color: loading || !input.trim() ? "#9ca3af" : "#fff",
            cursor: loading || !input.trim() ? "not-allowed" : "pointer",
            fontSize: 18,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          ↑
        </button>
      </div>
    </div>
  );
}
