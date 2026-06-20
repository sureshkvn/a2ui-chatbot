import React from "react";

interface ChatBubbleProps {
  role: "user" | "bot";
  children: React.ReactNode;
}

export function ChatBubble({ role, children }: ChatBubbleProps) {
  const isUser = role === "user";
  return (
    <div
      style={{
        display: "flex",
        justifyContent: isUser ? "flex-end" : "flex-start",
        marginBottom: 12,
      }}
    >
      {!isUser && (
        <div
          style={{
            width: 28,
            height: 28,
            borderRadius: "50%",
            background: "#6366f1",
            color: "#fff",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 12,
            fontWeight: 700,
            marginRight: 8,
            flexShrink: 0,
            marginTop: 2,
          }}
        >
          A
        </div>
      )}
      <div
        style={{
          maxWidth: "75%",
          padding: isUser ? "10px 14px" : "0",
          borderRadius: isUser ? "16px 16px 4px 16px" : 0,
          background: isUser ? "#6366f1" : "transparent",
          color: isUser ? "#fff" : "#111827",
          fontSize: 14,
          lineHeight: 1.5,
        }}
      >
        {children}
      </div>
    </div>
  );
}
