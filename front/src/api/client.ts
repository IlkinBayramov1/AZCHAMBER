/** Base API client configuration for connecting to back/. */
export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "/api/v1";

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export async function apiRequest<T>(path: string, init?: RequestInit & { timeoutMs?: number }): Promise<T> {
  const { timeoutMs = 10000, headers, body, ...rest } = init ?? {};
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  const isFormData = typeof FormData !== "undefined" && body instanceof FormData;
  const finalHeaders: HeadersInit = isFormData
    ? { ...headers }
    : { "Content-Type": "application/json", ...headers };

  try {
    const res = await fetch(`${API_BASE_URL}${path}`, {
      credentials: "include",
      headers: finalHeaders,
      body,
      signal: controller.signal,
      ...rest,
    });

    const contentType = res.headers.get("content-type") ?? "";
    const isJson = contentType.includes("application/json");
    const data = isJson ? await res.json() : null;

    if (!res.ok) {
      const msg = (data && typeof data === "object" && "message" in data && typeof data.message === "string")
        ? data.message
        : `Request failed (${res.status})`;
      throw new ApiError(res.status, msg);
    }

    return data as T;
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") {
      throw new ApiError(408, "Request timed out. Please try again.");
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}
