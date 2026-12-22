import { apiRequest } from "./client";
import type { CompanyInfo } from "./auth.api";

export const STANDARD_SECTORS = [
  "Energy & renewables",
  "Oil & gas services",
  "Agriculture & food",
  "Water management",
  "Pharmaceuticals & healthcare",
  "ICT",
  "Logistics & transport",
  "Construction & engineering",
  "Manufacturing & machinery",
  "Education",
  "Tourism",
  "Finance",
  "Professional services",
  "Other",
] as const;

export const TENDER_REQUEST_TYPES = [
  "Tender",
  "RFP",
  "Partner Search",
  "Supplier Request",
  "Co-investment",
] as const;

export const INQUIRY_CATEGORIES = [
  "Service Request",
  "Membership",
  "Introductions",
  "Events & Partnerships",
  "Technical Support",
  "Other",
] as const;

export type PortalStats = {
  upcomingEvents: number;
  verifiedMembers: number;
  myInsights?: number;
  openTenders?: number;
  myEvents?: number;
  activeOffers?: number;
  myInquiries?: number;
};

export type PortalInsightBlock = string | { img: string; caption?: string };

export type PortalInsightItem = {
  id: string;
  slug: string;
  title: string;
  category: string;
  date: string;
  imageKey: string;
  hasUploadedImage: boolean;
  coverImageUrl?: string | null;
  body: PortalInsightBlock[];
  published: boolean;
  authorUserId?: string | null;
  authorName?: string | null;
  createdAt: string;
  updatedAt: string;
};

export type PortalTenderItem = {
  id: string;
  authorUserId: string;
  companyId?: string | null;
  companyName: string;
  title: string;
  requestType: string;
  targetSectors: string[];
  description: string;
  budgetOrScale?: string | null;
  deadline?: string | null;
  contactEmail: string;
  status: "OPEN" | "CLOSED";
  notifiedCount: number;
  published: boolean;
  matchesMySector: boolean;
  createdAt: string;
  updatedAt: string;
};

export type PortalEventItem = {
  id: string;
  slug: string;
  title: string;
  type: string;
  date: string;
  end?: string | null;
  time: string;
  city: string;
  venue?: string | null;
  imageKey: string;
  hasUploadedImage: boolean;
  coverImageUrl?: string | null;
  body: PortalInsightBlock[];
  published: boolean;
  authorUserId?: string | null;
  authorName?: string | null;
  createdAt: string;
  updatedAt: string;
};

export type PortalInquiryItem = {
  id: string;
  category: string;
  payload: Record<string, unknown>;
  filePaths: string[];
  status: "NEW" | "IN_REVIEW" | "APPROVED" | "REJECTED";
  adminNote?: string | null;
  createdAt: string;
};

export type PortalOfferItem = {
  id: string;
  authorUserId: string;
  companyId?: string | null;
  companyName: string;
  title: string;
  productOrService: string;
  discountLabel: string;
  promoCode?: string | null;
  description: string;
  validUntil?: string | null;
  website?: string | null;
  hasImage: boolean;
  imageUrl?: string | null;
  published: boolean;
  createdAt: string;
  updatedAt: string;
};

export function getPortalDashboard() {
  return apiRequest<{
    ok: boolean;
    company: CompanyInfo | null;
    stats: PortalStats;
  }>("/portal/dashboard");
}

export function updatePortalCompany(payload: {
  name: string;
  sector: string;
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

// 1. Insights / News
export function getPortalInsights() {
  return apiRequest<{ ok: boolean; articles: PortalInsightItem[]; categories?: string[]; imageKeys?: string[] }>("/portal/insights");
}

export function createPortalInsight(formData: FormData) {
  return apiRequest<{ ok: boolean; article: PortalInsightItem }>("/portal/insights", {
    method: "POST",
    body: formData,
    timeoutMs: 60000,
  });
}

export function updatePortalInsight(id: string, formData: FormData) {
  return apiRequest<{ ok: boolean; article: PortalInsightItem }>(`/portal/insights/${id}`, {
    method: "PUT",
    body: formData,
    timeoutMs: 60000,
  });
}

export function deletePortalInsight(id: string) {
  return apiRequest<{ ok: boolean }>(`/portal/insights/${id}`, { method: "DELETE" });
}

// 2. Tenders & Partner Requests
export function getPortalTenders() {
  return apiRequest<{
    ok: boolean;
    tenders: PortalTenderItem[];
    myCompanySector?: string | null;
    requestTypes?: string[];
    sectors?: string[];
  }>("/portal/tenders");
}

export function createPortalTender(payload: {
  title: string;
  requestType: string;
  targetSectors: string[];
  description: string;
  budgetOrScale?: string | null;
  deadline?: string | null;
  contactEmail: string;
}) {
  return apiRequest<{ ok: boolean; tender: PortalTenderItem; notifiedCount: number }>("/portal/tenders", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updatePortalTenderStatus(id: string, status: "OPEN" | "CLOSED") {
  return apiRequest<{ ok: boolean; tender: PortalTenderItem }>(`/portal/tenders/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}

export function deletePortalTender(id: string) {
  return apiRequest<{ ok: boolean }>(`/portal/tenders/${id}`, { method: "DELETE" });
}

// 3. Promoted Member Events
export function getPortalEvents() {
  return apiRequest<{ ok: boolean; events: PortalEventItem[]; eventTypes?: string[]; imageKeys?: string[] }>("/portal/events");
}

export function createPortalEvent(formData: FormData) {
  return apiRequest<{ ok: boolean; event: PortalEventItem }>("/portal/events", {
    method: "POST",
    body: formData,
    timeoutMs: 60000,
  });
}

export function updatePortalEvent(id: string, formData: FormData) {
  return apiRequest<{ ok: boolean; event: PortalEventItem }>(`/portal/events/${id}`, {
    method: "PUT",
    body: formData,
    timeoutMs: 60000,
  });
}

export function deletePortalEvent(id: string) {
  return apiRequest<{ ok: boolean }>(`/portal/events/${id}`, { method: "DELETE" });
}

// 4. Inquiries to AZCHAM Admin
export function getPortalInquiries() {
  return apiRequest<{ ok: boolean; inquiries: PortalInquiryItem[]; categories?: string[] }>("/portal/inquiries");
}

export function createPortalInquiry(formData: FormData) {
  return apiRequest<{ ok: boolean; inquiry: PortalInquiryItem }>("/portal/inquiries", {
    method: "POST",
    body: formData,
    timeoutMs: 60000,
  });
}

// 5. Exclusive Member Offers
export function getPortalOffers() {
  return apiRequest<{ ok: boolean; offers: PortalOfferItem[] }>("/portal/offers");
}

export function createPortalOffer(formData: FormData) {
  return apiRequest<{ ok: boolean; offer: PortalOfferItem }>("/portal/offers", {
    method: "POST",
    body: formData,
    timeoutMs: 60000,
  });
}

export function updatePortalOffer(id: string, formData: FormData) {
  return apiRequest<{ ok: boolean; offer: PortalOfferItem }>(`/portal/offers/${id}`, {
    method: "PUT",
    body: formData,
    timeoutMs: 60000,
  });
}

export function deletePortalOffer(id: string) {
  return apiRequest<{ ok: boolean }>(`/portal/offers/${id}`, { method: "DELETE" });
}
