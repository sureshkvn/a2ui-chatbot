export interface A2UIEnvelope {
  version: "v0.9.1";
  createSurface?: { surfaceId: string; catalogId: string; sendDataModel?: boolean };
  updateComponents?: { surfaceId: string; components: A2UIComponent[] };
  deleteSurface?: { surfaceId: string };
}

export interface A2UIComponent {
  id: string;
  type: string;
  props?: Record<string, unknown>;
  children?: string[];
  actions?: Array<{ trigger: string; event?: { name: string; context?: Record<string, unknown> } }>;
}

export interface TextChatMessage {
  id: string;
  role: "user" | "bot";
  type: "text";
  content: string;
}

export interface SurfaceChatMessage {
  id: string;
  role: "bot";
  type: "surface";
  surfaceId: string;
  messages: A2UIEnvelope[];
}

export type ChatMessage = TextChatMessage | SurfaceChatMessage;

export interface ApiTextResponse {
  type: "text";
  content: string;
  deleteEnvelopes: A2UIEnvelope[];
}

export interface ApiSurfaceResponse {
  type: "surface";
  surfaceId: string;
  messages: A2UIEnvelope[];
}

export type ApiResponse = ApiTextResponse | ApiSurfaceResponse;
