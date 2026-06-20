import Anthropic from "@anthropic-ai/sdk";
import { v4 as uuidv4 } from "uuid";
import { A2UIEnvelope, ChatResponse, SurfaceResponse, TextResponse } from "./types";

const client = new Anthropic();

const SYSTEM_PROMPT = `You are an A2UI payload mapper. You receive a chatbot response text and must decide whether to render it as plain text or as a rich A2UI component surface.

A2UI v0.9.1 component catalog (Basic):
- Text: { id, type:"Text", props: { text: string, style?: "body"|"heading"|"caption" }, children: [] }
- Button: { id, type:"Button", props: { label: string }, actions: [{ trigger:"onClick", event:{ name: string } }], children: [] }
- TextField: { id, type:"TextField", props: { placeholder?: string, label?: string }, actions: [{ trigger:"onChange", event:{ name:"fieldChanged", context:{ field: string } } }], children: [] }
- Card: { id, type:"Card", props: { title?: string }, children: [childId, ...] }
- Row: { id, type:"Row", props: {}, children: [childId, ...] }
- Column: { id, type:"Column", props: {}, children: [childId, ...] }
- List: { id, type:"List", props: {}, children: [childId, ...] }
- ChoicePicker: { id, type:"ChoicePicker", props: { label: string, options: string[] }, actions: [{ trigger:"onChange", event:{ name:"choiceSelected", context:{ field: string } } }], children: [] }
- Divider: { id, type:"Divider", props: {}, children: [] }

Rules:
1. The root component MUST have id "root".
2. All components are in a flat list (adjacency list — children reference other component ids by string).
3. Each component id must be unique and descriptive (e.g. "title", "btn-submit", "field-order", "status-card").
4. Leaf components (Text, Button, TextField, ChoicePicker, Divider) must have children: [].

STRONG BIAS TOWARD SURFACES. Use a surface for ANYTHING that has:
- Multiple pieces of information (status details, specs, pricing breakdown, policy steps)
- A list of options, choices, or next steps (even 2 options qualifies)
- Any request for user input (order number, email, reason for return)
- A numbered or bulleted list in the response
- Shipping options, return options, refund options, or payment plans
- An order status with fields like carrier, date, tracking number
- A product description with multiple attributes

Use plain text ONLY for: a pure greeting with no enumerated options, or a single short sentence with no structure at all.

CRITICAL INPUT RULE: onChange events (ChoicePicker, TextField) only update local state — they do NOT submit to the server. Only a Button onClick submits. Therefore: whenever a surface contains any ChoicePicker or TextField, you MUST also include a Button (e.g. "Submit", "Confirm", "Continue") so the user can send their selections. Never leave a ChoicePicker or TextField without a paired Button.

Examples of surface mappings:
- "We offer Standard, Express, and Overnight" → ChoicePicker with those 3 options + Button("Choose this option")
- "Order shipped, tracking 12345, arrives tomorrow" → Card with Row/Text fields (no input, no button needed)
- "Please provide your order number" → TextField + Button("Look up order")
- "To start a return: 1) … 2) … 3) …" → Card with Column of Text items + Button("Start return")
- "I can help with: orders, returns, shipping" → ChoicePicker + Button("Continue")
- "Available in sizes S/M/L and colors Black/White/Navy" → two ChoicePickers (size, color) + Button("Add to cart")

You must respond with ONLY valid JSON in one of these two shapes:

Shape A (plain text — use sparingly):
{ "type": "text", "content": "<the chatbot message verbatim>" }

Shape B (surface — use for almost everything):
{
  "type": "surface",
  "components": [
    { "id": "root", "type": "Column", "props": {}, "children": ["child1", "child2"] },
    ...all other components...
  ]
}

No markdown, no explanation, no code fences — raw JSON only.`;

export async function mapToA2UI(
  botText: string,
  surfaceId: string
): Promise<ChatResponse> {
  const message = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 1024,
    system: SYSTEM_PROMPT,
    messages: [
      {
        role: "user",
        content: `Map this chatbot response to A2UI:\n\n"${botText}"`,
      },
    ],
  });

  const raw = (message.content[0] as { type: string; text: string }).text.trim();

  let parsed: { type: string; content?: string; components?: unknown[] };
  try {
    parsed = JSON.parse(raw);
  } catch {
    // LLM returned something unparseable — fall back to text
    return { type: "text", content: botText } satisfies TextResponse;
  }

  if (parsed.type === "text" || !parsed.components) {
    return { type: "text", content: parsed.content ?? botText } satisfies TextResponse;
  }

  const envelopes: A2UIEnvelope[] = [
    {
      version: "v0.9.1",
      createSurface: { surfaceId, catalogId: "basic", sendDataModel: true },
    },
    {
      version: "v0.9.1",
      updateComponents: {
        surfaceId,
        components: parsed.components as never,
      },
    },
  ];

  return {
    type: "surface",
    surfaceId,
    messages: envelopes,
  } satisfies SurfaceResponse;
}
