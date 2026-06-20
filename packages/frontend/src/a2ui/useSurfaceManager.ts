import { useState, useCallback } from "react";
import type { A2UISurface, A2UIEnvelope, A2UIComponent } from "./types";

function deepMerge(
  base: Record<string, unknown>,
  patch: Record<string, unknown>
): Record<string, unknown> {
  const result = { ...base };
  for (const key of Object.keys(patch)) {
    const bv = base[key], pv = patch[key];
    result[key] =
      pv && typeof pv === "object" && !Array.isArray(pv) &&
      bv && typeof bv === "object" && !Array.isArray(bv)
        ? deepMerge(bv as Record<string, unknown>, pv as Record<string, unknown>)
        : pv;
  }
  return result;
}

export function useSurfaceManager() {
  const [surfaces, setSurfaces] = useState<Record<string, A2UISurface>>({});

  const dispatch = useCallback((envelopes: A2UIEnvelope[]) => {
    setSurfaces((prev) => {
      let next = { ...prev };

      for (const envelope of envelopes) {
        if ("createSurface" in envelope) {
          const { surfaceId } = envelope.createSurface;
          next = {
            ...next,
            [surfaceId]: { surfaceId, components: {}, rootId: "root", dataModel: {} },
          };
        } else if ("updateComponents" in envelope) {
          const { surfaceId, components } = envelope.updateComponents;
          const surface = next[surfaceId];
          if (!surface) continue;
          const updated = { ...surface.components };
          components.forEach((c: A2UIComponent) => { updated[c.id] = c; });
          next = { ...next, [surfaceId]: { ...surface, components: updated } };
        } else if ("updateDataModel" in envelope) {
          const { surfaceId, data } = envelope.updateDataModel;
          const surface = next[surfaceId];
          if (!surface) continue;
          next = {
            ...next,
            [surfaceId]: { ...surface, dataModel: deepMerge(surface.dataModel, data) },
          };
        } else if ("deleteSurface" in envelope) {
          const { surfaceId } = envelope.deleteSurface;
          const copy = { ...next };
          delete copy[surfaceId];
          next = copy;
        }
      }

      return next;
    });
  }, []);

  return { surfaces, dispatch };
}
