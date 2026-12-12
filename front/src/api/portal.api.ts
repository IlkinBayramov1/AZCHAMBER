import { apiRequest } from "./client";
import type { CompanyInfo } from "./auth.api";

export function getPortalDashboard() {
  return apiRequest<{
    ok: boolean;
    company: CompanyInfo | null;
    stats: { upcomingEvents: number; verifiedMembers: number };
  }>("/portal/dashboard");
}

export function updatePortalCompany(payload: {
  name: string;
  sector?: string;
  country: string;
  website?: string;
  description?: string;
}) {
  return apiRequest<{ ok: boolean; company: CompanyInfo; message: string }>("/portal/company", {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export function getPortalDirectory() {
  return apiRequest<{
    ok: boolean;
    companies: Array<{
      id: string;
      name: string;
      sector?: string | null;
      country: string;
      website?: string | null;
      membershipTier: string;
    }>;
  }>("/portal/directory");
}
