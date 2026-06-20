# A2UI Customer Service Chatbot PoC

A proof-of-concept demonstrating the **A2UI v0.9.1** agent-to-UI protocol. Instead of returning plain text, an LLM classifies chatbot responses and emits structured A2UI JSON payloads that a React frontend renders as native UI components — choice pickers, forms, cards, and more — without any HTML or JavaScript being sent from the server.

> **A2UI** is an open standard (announced by Google, December 2025, under the Linux Foundation) that lets agents "speak UI." The agent outputs a JSON description of components; the client maps each to its own native widgets.

---

## Architecture

```
┌─────────────────────────────────────────────────────┐
│              Layer 1 · React Frontend               │
│  Vite + React + TypeScript                          │
│  Custom A2UI surface renderer (no third-party SDK)  │
│  Chat thread renders text bubbles and A2UI surfaces │
└────────────────────┬────────────────────────────────┘
                     │ POST /api/chat
┌────────────────────▼────────────────────────────────┐
│           Layer 2 · A2UI Orchestrator               │
│  Express + TypeScript                               │
│  Calls Layer 3 → gets raw text response             │
│  Sends text to Claude (claude-sonnet-4-6)           │
│  LLM classifies and maps to A2UI component payload  │
│  Returns { type: "text" } or { type: "surface" }    │
└────────────────────┬────────────────────────────────┘
                     │ getResponse(message): string
┌────────────────────▼────────────────────────────────┐
│              Layer 3 · Mock Chatbot                 │
│  Pure TypeScript module — no HTTP, no LLM           │
│  Keyword-matched categories, random response pool   │
│  greeting · order-status · shipping · returns ·     │
│  product-info · payment · clarify · options · error │
└─────────────────────────────────────────────────────┘
```

### Key design decisions

| Decision | Choice | Reason |
|---|---|---|
| Transport | REST (request/response) | Simple to debug for a PoC |
| Surface lifecycle | Persistent per message | User can scroll back and see every UI card |
| A2UI renderer | Custom (~200 lines) | `@a2ui-bridge` packages are at v0.1.0; full control preferred |
| LLM for mapping only | Layer 2 only | Layer 3 has zero A2UI awareness; clean separation |
| Monorepo | npm workspaces | No Turborepo overhead for a PoC |

---

## Monorepo Structure

```
a2Ui/
├── package.json                  ← workspace root (npm workspaces)
├── packages/
│   ├── chatbot/                  ← Layer 3
│   │   ├── src/
│   │   │   ├── index.ts          ← getResponse(message): string
│   │   │   └── responses.ts      ← hardcoded response corpus + keyword map
│   │   ├── package.json
│   │   └── tsconfig.json
│   │
│   ├── orchestrator/             ← Layer 2
│   │   ├── src/
│   │   │   ├── index.ts          ← Express server, POST /api/chat
│   │   │   ├── mapper.ts         ← LLM mapper (Anthropic SDK)
│   │   │   └── types.ts          ← shared TypeScript types
│   │   ├── .env.example          ← copy to .env and add your API key
│   │   ├── package.json
│   │   └── tsconfig.json
│   │
│   └── frontend/                 ← Layer 1
│       ├── src/
│       │   ├── App.tsx           ← chat thread, message state, input bar
│       │   ├── api.ts            ← REST client for /api/chat
│       │   ├── types.ts          ← ChatMessage, ApiResponse types
│       │   ├── a2ui/
│       │   │   ├── SurfaceRenderer.tsx   ← A2UI component catalog + recursive renderer
│       │   │   ├── useSurfaceManager.ts  ← surface state (create/update/delete)
│       │   │   └── types.ts              ← A2UI envelope + component types
│       │   └── components/
│       │       └── ChatBubble.tsx        ← styled chat bubble wrapper
│       ├── package.json
│       └── vite.config.ts
```

---

## A2UI Protocol — How It Works

Every bot response goes through the orchestrator's LLM mapper, which returns one of two shapes:

**Plain text** (greetings, short factual answers):
```json
{ "type": "text", "content": "Hi there! How can I help?" }
```

**A2UI surface** (options, forms, structured info):
```json
{
  "type": "surface",
  "surfaceId": "uuid-here",
  "messages": [
    { "version": "v0.9.1", "createSurface": { "surfaceId": "...", "catalogId": "basic" } },
    {
      "version": "v0.9.1",
      "updateComponents": {
        "surfaceId": "...",
        "components": [
          { "id": "root", "type": "Column", "props": {}, "children": ["title", "picker", "btn"] },
          { "id": "title", "type": "Text", "props": { "text": "Choose a shipping option", "style": "heading" }, "children": [] },
          { "id": "picker", "type": "ChoicePicker", "props": { "label": "Speed", "options": ["Standard", "Express", "Overnight"] }, "actions": [{ "trigger": "onChange", "event": { "name": "choiceSelected", "context": { "field": "speed" } } }], "children": [] },
          { "id": "btn", "type": "Button", "props": { "label": "Continue" }, "actions": [{ "trigger": "onClick", "event": { "name": "submit" } }], "children": [] }
        ]
      }
    }
  ]
}
```

The component tree is a **flat adjacency list** — each component references its children by ID. The `root` component is always the entry point. `onChange` events (ChoicePicker, TextField) update local state only; `onClick` (Button) sends the accumulated data model to the server.

### Supported A2UI components

| Component | Renders as |
|---|---|
| `Column` | Vertical flex container |
| `Row` | Horizontal flex container |
| `Text` | Paragraph or heading (`style: "body" \| "heading" \| "caption"`) |
| `Button` | Submit button — triggers server action on click |
| `TextField` | Text input — updates local data model on change |
| `Card` | Bordered card with optional title |
| `List` | Vertical list container |
| `ChoicePicker` | Pill-button group — highlights selected, updates local state |
| `Divider` | Horizontal rule |

---

## Quick Start

### Prerequisites

- Node.js 18+
- An [Anthropic API key](https://console.anthropic.com)

### 1. Clone and install

```bash
git clone https://github.com/sureshkvn/a2ui-chatbot.git
cd a2ui-chatbot
npm install
```

### 2. Configure the Orchestrator API key

```bash
cp packages/orchestrator/.env.example packages/orchestrator/.env
```

Open `packages/orchestrator/.env` and set your key:

```env
ANTHROPIC_API_KEY=sk-ant-...your-key-here...
PORT=3001
```

> ⚠️ Never commit `.env`. It is listed in `.gitignore`.

### 3. Build Layer 3 (chatbot module)

The orchestrator imports the chatbot as a local workspace package, so it must be compiled first:

```bash
npm run build -w packages/chatbot
```

### 4. Start the Orchestrator (Layer 2)

```bash
npm run dev -w packages/orchestrator
# Running on http://localhost:3001
```

### 5. Start the Frontend (Layer 1)

In a separate terminal:

```bash
npm run dev -w packages/frontend
# Running on http://localhost:5173
```

Open **http://localhost:5173** in your browser.

### Run both servers together (from root)

```bash
npm run dev
```

This uses `concurrently` to start both the orchestrator and frontend in one terminal.

---

## Example Interactions

| You type | Layer 3 picks | LLM renders |
|---|---|---|
| `hello` | greeting text | Plain text bubble |
| `what are my shipping options` | shipping tiers | Card + ChoicePicker + Button |
| `I need to return my order` | return policy | Card with steps + Button |
| `tell me about this product` | product specs | Card with Row/Text fields |
| `what can you help me with` | options list | ChoicePicker of topics + Button |
| `track my order` | order status | Card with tracking fields |

---

## Extending

- **Swap Layer 3** for a real LLM or API — `getResponse(message): string` is the only contract.
- **Add components** — extend the `CATALOG` map in `packages/frontend/src/a2ui/SurfaceRenderer.tsx`.
- **Add response categories** — add entries to `RESPONSES` and `KEYWORDS` in `packages/chatbot/src/responses.ts`.
- **Switch transport** — the A2UI renderer is transport-agnostic; replace the REST fetch in `api.ts` with SSE or WebSocket without touching the renderer.
