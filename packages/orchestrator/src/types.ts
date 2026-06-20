export interface ChatRequest {
  message: string;
  surfaceId?: string;
  dataModel?: Record<string, unknown>;
}

export interface TextResponse {
  type: "text";
  content: string;
}

export interface A2UIEnvelope {
  version: "v0.9.1";
  createSurface?: {
    surfaceId: string;
    catalogId: string;
    sendDataModel?: boolean;
  };
  updateComponents?: {
    surfaceId: string;
    components: A2UIComponent[];
  };
  deleteSurface?: {
    surfaceId: string;
  };
}

export interface A2UIComponent {
  id: string;
  type: string;
  props?: Record<string, unknown>;
  children?: string[];
  actions?: A2UIAction[];
}

export interface A2UIAction {
  trigger: string;
  event?: { name: string; context?: Record<string, unknown> };
}

export interface SurfaceResponse {
  type: "surface";
  surfaceId: string;
  messages: A2UIEnvelope[];
}

export type ChatResponse = TextResponse | SurfaceResponse;
