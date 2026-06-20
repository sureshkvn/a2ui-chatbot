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

export interface A2UISurface {
  surfaceId: string;
  components: Record<string, A2UIComponent>;
  rootId: string;
  dataModel: Record<string, unknown>;
}

export type A2UIEnvelope =
  | { version: string; createSurface: { surfaceId: string; catalogId: string; sendDataModel?: boolean } }
  | { version: string; updateComponents: { surfaceId: string; components: A2UIComponent[] } }
  | { version: string; updateDataModel: { surfaceId: string; data: Record<string, unknown> } }
  | { version: string; deleteSurface: { surfaceId: string } };
