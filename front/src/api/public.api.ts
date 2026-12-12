import { apiRequest } from "./client";
import type { EventItem } from "./admin.api";

export function getPublicEvents() {
  return apiRequest<{ ok: boolean; events: EventItem[] }>("/public/events");
}
