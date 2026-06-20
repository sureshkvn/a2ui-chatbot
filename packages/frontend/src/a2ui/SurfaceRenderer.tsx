import React from "react";
import type { A2UISurface, A2UIComponent } from "./types";

// ── Catalog: A2UI type → React component ─────────────────────────────────────

interface CatalogProps {
  comp: A2UIComponent;
  children: React.ReactNode;
  onAction: (trigger: string, value?: unknown) => void;
}

function ColComp({ children }: CatalogProps) {
  return <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>{children}</div>;
}

function RowComp({ children }: CatalogProps) {
  return <div style={{ display: "flex", flexDirection: "row", gap: 10, flexWrap: "wrap" }}>{children}</div>;
}

function TextComp({ comp }: CatalogProps) {
  const text = comp.props?.text as string ?? "";
  const style = comp.props?.style as string | undefined;
  if (style === "heading") return <h3 style={{ margin: 0, fontWeight: 600, fontSize: 16 }}>{text}</h3>;
  if (style === "caption") return <p style={{ margin: 0, fontSize: 12, color: "#6b7280" }}>{text}</p>;
  return <p style={{ margin: 0, fontSize: 14, lineHeight: 1.5 }}>{text}</p>;
}

function ButtonComp({ comp, onAction }: CatalogProps) {
  const label = comp.props?.label as string ?? "Submit";
  return (
    <button
      onClick={() => onAction("onClick")}
      style={{
        padding: "8px 16px",
        borderRadius: 6,
        border: "none",
        background: "#6366f1",
        color: "#fff",
        fontWeight: 500,
        fontSize: 14,
        cursor: "pointer",
      }}
    >
      {label}
    </button>
  );
}

function TextFieldComp({ comp, onAction }: CatalogProps) {
  const placeholder = comp.props?.placeholder as string ?? "";
  const label = comp.props?.label as string | undefined;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
      {label && <label style={{ fontSize: 12, fontWeight: 500, color: "#374151" }}>{label}</label>}
      <input
        type="text"
        placeholder={placeholder}
        onChange={(e) => onAction("onChange", e.target.value)}
        style={{
          padding: "8px 12px",
          borderRadius: 6,
          border: "1px solid #d1d5db",
          fontSize: 14,
          outline: "none",
        }}
      />
    </div>
  );
}

function CardComp({ comp, children }: CatalogProps) {
  const title = comp.props?.title as string | undefined;
  return (
    <div
      style={{
        border: "1px solid #e5e7eb",
        borderRadius: 8,
        padding: 16,
        background: "#fff",
        boxShadow: "0 1px 3px rgba(0,0,0,0.07)",
      }}
    >
      {title && <h4 style={{ margin: "0 0 10px", fontWeight: 600, fontSize: 15 }}>{title}</h4>}
      {children}
    </div>
  );
}

function ListComp({ children }: CatalogProps) {
  return <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>{children}</div>;
}

function ChoicePickerComp({ comp, onAction }: CatalogProps) {
  const [selected, setSelected] = React.useState<string | null>(null);
  const label = comp.props?.label as string ?? "";
  const options = (comp.props?.options as string[]) ?? [];
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      {label && <label style={{ fontSize: 12, fontWeight: 500, color: "#374151" }}>{label}</label>}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        {options.map((opt) => {
          const isSelected = selected === opt;
          return (
            <button
              key={opt}
              onClick={() => { setSelected(opt); onAction("onChange", opt); }}
              style={{
                padding: "6px 14px",
                borderRadius: 20,
                border: `1px solid ${isSelected ? "#4338ca" : "#6366f1"}`,
                background: isSelected ? "#4338ca" : "#eef2ff",
                color: isSelected ? "#fff" : "#4338ca",
                fontSize: 13,
                cursor: "pointer",
                fontWeight: isSelected ? 600 : 400,
                transition: "all 0.15s ease",
              }}
            >
              {opt}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function DividerComp() {
  return <hr style={{ border: "none", borderTop: "1px solid #e5e7eb", margin: "4px 0" }} />;
}

const CATALOG: Record<string, React.ComponentType<CatalogProps>> = {
  Column: ColComp,
  Row: RowComp,
  Text: TextComp,
  Button: ButtonComp,
  TextField: TextFieldComp,
  Card: CardComp,
  List: ListComp,
  ChoicePicker: ChoicePickerComp,
  Divider: DividerComp,
};

// ── Recursive node renderer ───────────────────────────────────────────────────

interface NodeProps {
  componentId: string;
  surface: A2UISurface;
  onServerAction: (actionName: string, dataModel: Record<string, unknown>) => void;
  localData: Record<string, unknown>;
  onLocalUpdate: (patch: Record<string, unknown>) => void;
}

function A2UINode({ componentId, surface, onServerAction, localData, onLocalUpdate }: NodeProps) {
  const comp = surface.components[componentId];
  if (!comp) return null;

  const Comp = CATALOG[comp.type];
  if (!Comp) {
    console.warn(`[A2UI] Unknown component type: "${comp.type}"`);
    return null;
  }

  const handleAction = (trigger: string, value?: unknown) => {
    const matched = comp.actions?.find((a) => a.trigger === trigger);
    if (!matched) return;

    const field = matched.event?.context?.field as string | undefined;

    if (trigger === "onChange") {
      // onChange only updates local state — never fires server action
      if (field && value !== undefined) onLocalUpdate({ [field]: value });
      return;
    }

    // onClick fires server action with the full accumulated local data model
    if (trigger === "onClick" && matched.event) {
      onServerAction(matched.event.name, localData);
    }
  };

  const renderedChildren = comp.children?.map((childId) => (
    <A2UINode
      key={childId}
      componentId={childId}
      surface={surface}
      onServerAction={onServerAction}
      localData={localData}
      onLocalUpdate={onLocalUpdate}
    />
  ));

  return (
    <Comp comp={comp} onAction={handleAction}>
      {renderedChildren}
    </Comp>
  );
}

// ── Surface root ──────────────────────────────────────────────────────────────

interface SurfaceRendererProps {
  surface: A2UISurface;
  onServerAction: (actionName: string, dataModel: Record<string, unknown>) => void;
}

export function SurfaceRenderer({ surface, onServerAction }: SurfaceRendererProps) {
  const [localData, setLocalData] = React.useState<Record<string, unknown>>({});

  const handleLocalUpdate = (patch: Record<string, unknown>) => {
    setLocalData((prev) => ({ ...prev, ...patch }));
  };

  if (!surface.components[surface.rootId]) return null;

  return (
    <A2UINode
      componentId={surface.rootId}
      surface={surface}
      onServerAction={onServerAction}
      localData={{ ...surface.dataModel, ...localData }}
      onLocalUpdate={handleLocalUpdate}
    />
  );
}
