import { apiRequest } from "./client";

export type AdminOverview = {
  submissions: number;
  newSubmissions: number;
  contactSubmissions?: number;
  newContactSubmissions?: number;
  companies: number;
  subscribers: number;
  events: number;
  faqs?: number;
  documents?: number;
  partners?: number;
  membershipPlans?: number;
  services?: number;
  insights?: number;
  gallery?: number;
  memberInquiries?: number;
  newMemberInquiries?: number;
  tenders?: number;
  openTenders?: number;
  offers?: number;
};

export type AdminInsightBlock = string | { img: string; caption?: string };

export type AdminInsightItem = {
  id: string;
  slug: string;
  title: string;
  category: string;
  date: string;
  imageKey: string;
  hasUploadedImage: boolean;
  coverImageUrl?: string | null;
  body: AdminInsightBlock[];
  published: boolean;
  authorUserId?: string | null;
  authorName?: string | null;
  createdAt: string;
  updatedAt: string;
};

export type AdminServiceItem = {
  id: string;
  label: string;
  title: string;
  tag?: string | null;
  description: string;
  points: string[];
  ctaLabel: string;
  ctaHref: string;
  sortOrder: number;
  published: boolean;
  createdAt: string;
  updatedAt: string;
};

export type AdminMembershipPlanItem = {
  id: string;
  name: string;
  tag: string;
  audience: string;
  benefits: string[];
  priceLabel?: string | null;
  iconName: string;
  featured: boolean;
  sortOrder: number;
  published: boolean;
  createdAt: string;
  updatedAt: string;
};

export type AdminPartnerItem = {
  id: string;
  name: string;
  category: string;
  country: string;
  agreementType?: string | null;
  signedDate?: string | null;
  website?: string | null;
  description?: string | null;
  hasLogo: boolean;
  logoUrl?: string | null;
  sortOrder: number;
  published: boolean;
  createdAt: string;
  updatedAt: string;
};

export type AdminDocumentItem = {
  id: string;
  title: string;
  category: string;
  fileSizeBytes: number;
  sortOrder: number;
  published: boolean;
  showInFooter: boolean;
  hasUploadedFile: boolean;
  downloadUrl?: string | null;
  fileName: string;
  createdAt: string;
  updatedAt: string;
};

export type AdminFaqItem = {
  id: string;
  pageKey: string;
  question: string;
  answer: string;
  sortOrder: number;
  published: boolean;
  createdAt: string;
  updatedAt: string;
};

export type SubmissionItem = {
  id: string;
  category: string;
  payload: Record<string, string>;
  filePaths: string[] | null;
  status: "NEW" | "IN_REVIEW" | "APPROVED" | "REJECTED";
  adminNote?: string | null;
  createdAt: string;
};

export type AdminCompanyItem = {
  id: string;
  name: string;
  sector?: string | null;
  country: string;
  city?: string | null;
  website?: string | null;
  description?: string | null;
  membershipTier: string;
  memberSince: number;
  verified: boolean;
  published: boolean;
  hasLogo: boolean;
  logoUrl?: string | null;
  user?: { email: string; status: string } | null;
  createdAt?: string;
  updatedAt?: string;
};

export type AdminEventBlock = string | { img: string; caption?: string };

export type EventItem = {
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
  body: AdminEventBlock[];
  published: boolean;
  authorUserId?: string | null;
  authorName?: string | null;
  createdAt: string;
  updatedAt: string;
};

export function getAdminOverview() {
  return apiRequest<{ ok: boolean; stats: AdminOverview }>("/admin/overview");
}

export function getAdminSubmissions(filters?: { category?: string; status?: string; q?: string }) {
  const qs = new URLSearchParams();
  if (filters?.category && filters.category !== "ALL") qs.set("category", filters.category);
  if (filters?.status && filters.status !== "ALL") qs.set("status", filters.status);
  if (filters?.q?.trim()) qs.set("q", filters.q.trim());
  const qStr = qs.toString();
  return apiRequest<{ ok: boolean; submissions: SubmissionItem[] }>(`/admin/submissions${qStr ? `?${qStr}` : ""}`);
}

export function updateSubmissionStatus(id: string, status: SubmissionItem["status"], adminNote?: string | null) {
  return apiRequest<{ ok: boolean; submission: SubmissionItem }>(`/admin/submissions/${id}`, {
    method: "PATCH",
    body: JSON.stringify(adminNote !== undefined ? { status, adminNote } : { status }),
  });
}

export function deleteAdminSubmission(id: string) {
  return apiRequest<{ ok: boolean }>(`/admin/submissions/${id}`, { method: "DELETE" });
}

export function provisionMemberFromSubmission(id: string) {
  return apiRequest<{
    ok: boolean;
    user: { id: string; email: string; role: string; status: string };
    emailSent: boolean;
    emailMode: string;
    setupUrl?: string | null;
    message: string;
    submission: SubmissionItem;
  }>(`/admin/submissions/${id}/provision`, { method: "POST" });
}

export function resendMemberSetupLink(id: string) {
  return apiRequest<{
    ok: boolean;
    email: string;
    emailSent: boolean;
    emailMode: string;
    setupUrl?: string | null;
    message: string;
  }>(`/admin/submissions/${id}/resend-setup`, { method: "POST" });
}

export function getAdminCompanies() {
  return apiRequest<{ ok: boolean; companies: AdminCompanyItem[] }>("/admin/companies");
}

export function createAdminCompany(formData: FormData) {
  return apiRequest<{ ok: boolean; company: AdminCompanyItem }>("/admin/companies", {
    method: "POST",
    body: formData,
    timeoutMs: 60000,
  });
}

export function updateAdminCompanyDetails(id: string, formData: FormData) {
  return apiRequest<{ ok: boolean; company: AdminCompanyItem }>(`/admin/companies/${id}`, {
    method: "PUT",
    body: formData,
    timeoutMs: 60000,
  });
}

export function updateAdminCompany(
  id: string,
  data: { verified: boolean; membershipTier?: string; published?: boolean }
) {
  return apiRequest<{ ok: boolean; company: AdminCompanyItem }>(`/admin/companies/${id}`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });
}

export function deleteAdminCompany(id: string) {
  return apiRequest<{ ok: boolean }>(`/admin/companies/${id}`, { method: "DELETE" });
}

export function getAdminEvents() {
  return apiRequest<{ ok: boolean; events: EventItem[]; eventTypes?: string[]; imageKeys?: string[] }>("/admin/events");
}

export function createAdminEvent(formData: FormData) {
  return apiRequest<{ ok: boolean; event: EventItem }>("/admin/events", {
    method: "POST",
    body: formData,
    timeoutMs: 60000,
  });
}

export function updateAdminEvent(id: string, formData: FormData) {
  return apiRequest<{ ok: boolean; event: EventItem }>(`/admin/events/${id}`, {
    method: "PUT",
    body: formData,
    timeoutMs: 60000,
  });
}

export function deleteAdminEvent(id: string) {
  return apiRequest<{ ok: boolean }>(`/admin/events/${id}`, { method: "DELETE" });
}

export function getAdminNewsletter() {
  return apiRequest<{ ok: boolean; subscribers: Array<{ id: string; email: string; interests?: string | null; createdAt: string }> }>("/admin/newsletter");
}

export function getAdminFaqs(pageKey?: string) {
  const qs = pageKey ? `?pageKey=${encodeURIComponent(pageKey)}` : "";
  return apiRequest<{ ok: boolean; faqs: AdminFaqItem[] }>(`/admin/faqs${qs}`);
}

export function createAdminFaq(data: { pageKey: string; question: string; answer: string; sortOrder: number; published: boolean }) {
  return apiRequest<{ ok: boolean; faq: AdminFaqItem }>("/admin/faqs", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function updateAdminFaq(id: string, data: { pageKey: string; question: string; answer: string; sortOrder: number; published: boolean }) {
  return apiRequest<{ ok: boolean; faq: AdminFaqItem }>(`/admin/faqs/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export function deleteAdminFaq(id: string) {
  return apiRequest<{ ok: boolean }>(`/admin/faqs/${id}`, { method: "DELETE" });
}

export function getAdminDocuments() {
  return apiRequest<{ ok: boolean; documents: AdminDocumentItem[]; categories?: string[] }>("/admin/documents");
}

export function createAdminDocument(formData: FormData) {
  return apiRequest<{ ok: boolean; document: AdminDocumentItem }>("/admin/documents", {
    method: "POST",
    body: formData,
    timeoutMs: 60000,
  });
}

export function updateAdminDocument(id: string, formData: FormData) {
  return apiRequest<{ ok: boolean; document: AdminDocumentItem }>(`/admin/documents/${id}`, {
    method: "PUT",
    body: formData,
    timeoutMs: 60000,
  });
}

export function deleteAdminDocument(id: string) {
  return apiRequest<{ ok: boolean }>(`/admin/documents/${id}`, { method: "DELETE" });
}

export function getAdminPartners() {
  return apiRequest<{ ok: boolean; partners: AdminPartnerItem[]; categories?: string[] }>("/admin/partners");
}

export function createAdminPartner(formData: FormData) {
  return apiRequest<{ ok: boolean; partner: AdminPartnerItem }>("/admin/partners", {
    method: "POST",
    body: formData,
    timeoutMs: 60000,
  });
}

export function updateAdminPartner(id: string, formData: FormData) {
  return apiRequest<{ ok: boolean; partner: AdminPartnerItem }>(`/admin/partners/${id}`, {
    method: "PUT",
    body: formData,
    timeoutMs: 60000,
  });
}

export function deleteAdminPartner(id: string) {
  return apiRequest<{ ok: boolean }>(`/admin/partners/${id}`, { method: "DELETE" });
}

export type UpsertMembershipPlanPayload = {
  name: string;
  tag: string;
  audience: string;
  benefits: string[];
  priceLabel?: string;
  iconName: string;
  featured: boolean;
  sortOrder: number;
  published: boolean;
};

export function getAdminMembershipPlans() {
  return apiRequest<{ ok: boolean; plans: AdminMembershipPlanItem[]; icons?: string[] }>("/admin/membership-plans");
}

export function createAdminMembershipPlan(data: UpsertMembershipPlanPayload) {
  return apiRequest<{ ok: boolean; plan: AdminMembershipPlanItem }>("/admin/membership-plans", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function updateAdminMembershipPlan(id: string, data: UpsertMembershipPlanPayload) {
  return apiRequest<{ ok: boolean; plan: AdminMembershipPlanItem }>(`/admin/membership-plans/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export function deleteAdminMembershipPlan(id: string) {
  return apiRequest<{ ok: boolean }>(`/admin/membership-plans/${id}`, { method: "DELETE" });
}

export type UpsertServiceItemPayload = {
  label: string;
  title?: string;
  tag?: string;
  description: string;
  points: string[];
  ctaLabel?: string;
  ctaHref?: string;
  sortOrder: number;
  published: boolean;
};

export function getAdminServices() {
  return apiRequest<{ ok: boolean; services: AdminServiceItem[] }>("/admin/services");
}

export function createAdminService(data: UpsertServiceItemPayload) {
  return apiRequest<{ ok: boolean; service: AdminServiceItem }>("/admin/services", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function updateAdminService(id: string, data: UpsertServiceItemPayload) {
  return apiRequest<{ ok: boolean; service: AdminServiceItem }>(`/admin/services/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export function deleteAdminService(id: string) {
  return apiRequest<{ ok: boolean }>(`/admin/services/${id}`, { method: "DELETE" });
}

export function getAdminInsights() {
  return apiRequest<{ ok: boolean; articles: AdminInsightItem[]; categories?: string[]; imageKeys?: string[] }>("/admin/insights");
}

export function createAdminInsight(formData: FormData) {
  return apiRequest<{ ok: boolean; article: AdminInsightItem }>("/admin/insights", {
    method: "POST",
    body: formData,
    timeoutMs: 60000,
  });
}

export function updateAdminInsight(id: string, formData: FormData) {
  return apiRequest<{ ok: boolean; article: AdminInsightItem }>(`/admin/insights/${id}`, {
    method: "PUT",
    body: formData,
    timeoutMs: 60000,
  });
}

export function deleteAdminInsight(id: string) {
  return apiRequest<{ ok: boolean }>(`/admin/insights/${id}`, { method: "DELETE" });
}

export type AdminGalleryItem = {
  id: string;
  title: string;
  category: string;
  caption?: string | null;
  location?: string | null;
  takenDate: string;
  imageKey: string;
  hasUploadedImage: boolean;
  imageUrl?: string | null;
  sortOrder: number;
  published: boolean;
  createdAt: string;
  updatedAt: string;
};

export function getAdminGallery() {
  return apiRequest<{ ok: boolean; items: AdminGalleryItem[]; categories?: string[]; imageKeys?: string[] }>("/admin/gallery");
}

export function createAdminGalleryItem(formData: FormData) {
  return apiRequest<{ ok: boolean; item: AdminGalleryItem }>("/admin/gallery", {
    method: "POST",
    body: formData,
    timeoutMs: 60000,
  });
}

export function updateAdminGalleryItem(id: string, formData: FormData) {
  return apiRequest<{ ok: boolean; item: AdminGalleryItem }>(`/admin/gallery/${id}`, {
    method: "PUT",
    body: formData,
    timeoutMs: 60000,
  });
}

export function deleteAdminGalleryItem(id: string) {
  return apiRequest<{ ok: boolean }>(`/admin/gallery/${id}`, { method: "DELETE" });
}

export type AdminContactSettings = {
  leadText: string;
  address: string;
  phone?: string | null;
  email?: string | null;
  workingHours: string;
  languages: string;
  mapQuery?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  mapZoom: number;
  updatedAt: string;
};

export type UpdateContactSettingsPayload = {
  leadText: string;
  address: string;
  phone?: string | null;
  email?: string | null;
  workingHours: string;
  languages: string;
  mapQuery?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  mapZoom: number;
};

export function getAdminContactSettings() {
  return apiRequest<{ ok: boolean; contact: AdminContactSettings }>("/admin/contact");
}

export function updateAdminContactSettings(data: UpdateContactSettingsPayload) {
  return apiRequest<{ ok: boolean; contact: AdminContactSettings }>("/admin/contact", {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export type AdminTenderItem = {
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
  createdAt: string;
  updatedAt: string;
};

export type AdminOfferItem = {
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

export function getAdminTenders() {
  return apiRequest<{ ok: boolean; tenders: AdminTenderItem[] }>("/admin/tenders");
}

export function moderateAdminTender(id: string, data: { status?: "OPEN" | "CLOSED"; published?: boolean }) {
  return apiRequest<{ ok: boolean; tender: AdminTenderItem }>(`/admin/tenders/${id}`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });
}

export function deleteAdminTender(id: string) {
  return apiRequest<{ ok: boolean }>(`/admin/tenders/${id}`, { method: "DELETE" });
}

export function getAdminOffers() {
  return apiRequest<{ ok: boolean; offers: AdminOfferItem[] }>("/admin/offers");
}

export function moderateAdminOffer(id: string, published: boolean) {
  return apiRequest<{ ok: boolean; offer: AdminOfferItem }>(`/admin/offers/${id}`, {
    method: "PATCH",
    body: JSON.stringify({ published }),
  });
}

export function deleteAdminOffer(id: string) {
  return apiRequest<{ ok: boolean }>(`/admin/offers/${id}`, { method: "DELETE" });
}
