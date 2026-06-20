import type { ApiResponse } from "./types";

const BASE_URL = "http://localhost:3001";

export async function sendMessage(
  message: string,
  surfaceId?: string,
  dataModel?: Record<string, unknown>
): Promise<ApiResponse> {
  const res = await fetch(`${BASE_URL}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message, surfaceId, dataModel }),
  });

  if (!res.ok) {
    throw new Error(`Server error: ${res.status}`);
  }

  return res.json() as Promise<ApiResponse>;
}
