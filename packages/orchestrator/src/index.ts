import "dotenv/config";
import express from "express";
import cors from "cors";
import { v4 as uuidv4 } from "uuid";
import { getResponse } from "@a2ui-poc/chatbot";
import { mapToA2UI } from "./mapper";
import { ChatRequest, A2UIEnvelope } from "./types";

const app = express();
const PORT = process.env.PORT ?? 3001;

app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json());

app.post("/api/chat", async (req, res) => {
  const { message, surfaceId, dataModel } = req.body as ChatRequest;

  if (!message?.trim()) {
    res.status(400).json({ error: "message is required" });
    return;
  }

  // Build the effective message — if a dataModel came back from a surface action, enrich the message
  const effectiveMessage =
    dataModel && Object.keys(dataModel).length > 0
      ? `${message} (context: ${JSON.stringify(dataModel)})`
      : message;

  // Get raw chatbot response from Layer 3
  const botText = getResponse(effectiveMessage);

  // If client had an active surface, prepend its deleteSurface envelope
  const deleteEnvelopes: A2UIEnvelope[] = surfaceId
    ? [{ version: "v0.9.1", deleteSurface: { surfaceId } }]
    : [];

  // Map to A2UI via LLM
  const newSurfaceId = uuidv4();
  const response = await mapToA2UI(botText, newSurfaceId);

  if (response.type === "text") {
    res.json({
      type: "text",
      content: response.content,
      deleteEnvelopes,
    });
  } else {
    res.json({
      type: "surface",
      surfaceId: response.surfaceId,
      messages: [...deleteEnvelopes, ...response.messages],
    });
  }
});

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.listen(PORT, () => {
  console.log(`Orchestrator running on http://localhost:${PORT}`);
});
