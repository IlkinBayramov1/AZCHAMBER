import { apiRequest } from "./client";

export type AdminOverview = {
  submissions: number;
  newSubmissions: number;
  companies: number;
  subscribers: number;
  events: number;
};

export type SubmissionItem = {
  id: string;
  category: string;
  payload: Record<string, string>;
  filePaths: string[] | null;
  status: "NEW" | "IN_REVIEW" | "APPROVED" | "REJECTED";
  createdAt: string;
};

export type AdminCompanyItem = {
  id: string;
  name: string;
  sector?: string | null;
  country: string;
  membershipTier: string;
  verified: boolean;
  user: { email: string; status: string };
};

export type EventItem = {
  id: string;
  title: string;
  category: string;
  summary: string;
  location?: string | null;
  eventDate?: string | null;
  createdAt: string;
};

export function getAdminOverview() {
  return apiRequest<{ ok: boolean; stats: AdminOverview }>("/admin/overview");
}

export function getAdminSubmissions() {
  return apiRequest<{ ok: boolean; submissions: SubmissionItem[] }>("/admin/submissions");
}

export function updateSubmissionStatus(id: string, status: SubmissionItem["status"]) {
  return apiRequest<{ ok: boolean; submission: SubmissionItem }>(`/admin/submissions/${id}`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}

export function provisionMemberFromSubmission(id: string) {
  return apiRequest<{
    ok: boolean;
    user: { id: string; email: string; role: string };
    tempPassword: string;
    submission: SubmissionItem;
  }>(`/admin/submissions/${id}/provision`, { method: "POST" });
}

export function getAdminCompanies() {
  return apiRequest<{ ok: boolean; companies: AdminCompanyItem[] }>("/admin/companies");
}

export function updateAdminCompany(id: string, data: { verified: boolean; membershipTier?: string }) {
  return apiRequest<{ ok: boolean; company: AdminCompanyItem }>(`/admin/companies/${id}`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });
}

export function getAdminEvents() {
  return apiRequest<{ ok: boolean; events: EventItem[] }>("/admin/events");
}

export function createAdminEvent(data: { title: string; category: string; summary: string; location?: string; eventDate?: string }) {
  return apiRequest<{ ok: boolean; event: EventItem }>("/admin/events", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function deleteAdminEvent(id: string) {
  return apiRequest<{ ok: boolean }>(`/admin/events/${id}`, { method: "DELETE" });
}

export function getAdminNewsletter() {
  return apiRequest<{ ok: boolean; subscribers: Array<{ id: string; email: string; interests?: string | null; createdAt: string }> }>("/admin/newsletter");
}
