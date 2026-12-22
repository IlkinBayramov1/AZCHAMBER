import { apiRequest } from "./client";

export type PublicFaqItem = {
  id: string;
  pageKey: string;
  question: string;
  answer: string;
  sortOrder: number;
};

export type PublicDocumentItem = {
  id: string;
  title: string;
  category: string;
  fileSizeBytes: number;
  sortOrder: number;
  showInFooter?: boolean;
  downloadUrl?: string | null;
  fileName: string;
};

export type PublicPartnerItem = {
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
};

export type PublicMembershipPlanItem = {
  id: string;
  name: string;
  tag: string;
  audience: string;
  benefits: string[];
  priceLabel?: string | null;
  iconName: string;
  featured: boolean;
  sortOrder: number;
};

export type PublicMemberItem = {
  id: string;
  name: string;
  sector?: string | null;
  country: string;
  city?: string | null;
  website?: string | null;
  description?: string | null;
  membershipTier: string;
  memberSince: number;
  hasLogo: boolean;
  logoUrl?: string | null;
};

export type PublicServiceItem = {
  id: string;
  label: string;
  title: string;
  tag?: string | null;
  description: string;
  points: string[];
  ctaLabel: string;
  ctaHref: string;
  sortOrder: number;
};

export type PublicInsightBlock = string | { img: string; caption?: string };

export type PublicInsightItem = {
  id: string;
  slug: string;
  title: string;
  category: string;
  date: string;
  imageKey: string;
  hasUploadedImage: boolean;
  coverImageUrl?: string | null;
  authorUserId?: string | null;
  authorName?: string | null;
  body: PublicInsightBlock[];
};

export type PublicEventItem = {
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
  authorUserId?: string | null;
  authorName?: string | null;
  body: PublicInsightBlock[];
};

export function getPublicEvents(type?: string) {
  const qs = type ? `?type=${encodeURIComponent(type)}` : "";
  return apiRequest<{ ok: boolean; events: PublicEventItem[] }>(`/public/events${qs}`);
}

export function getPublicEventBySlug(slug: string) {
  return apiRequest<{ ok: boolean; event: PublicEventItem }>(`/public/events/${encodeURIComponent(slug)}`);
}

export type PublicGalleryItem = {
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
};

export function getPublicGallery(category?: string) {
  const qs = category ? `?category=${encodeURIComponent(category)}` : "";
  return apiRequest<{ ok: boolean; items: PublicGalleryItem[] }>(`/public/gallery${qs}`);
}

export type PublicContactSettings = {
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

export function getPublicContactSettings() {
  return apiRequest<{ ok: boolean; contact: PublicContactSettings }>("/public/contact");
}

export function getPublicFaqs(pageKey?: string) {
  const qs = pageKey ? `?pageKey=${encodeURIComponent(pageKey)}` : "";
  return apiRequest<{ ok: boolean; faqs: PublicFaqItem[] }>(`/public/faqs${qs}`);
}

export function getPublicDocuments(footerOnly = false) {
  const qs = footerOnly ? "?footer=true" : "";
  return apiRequest<{ ok: boolean; documents: PublicDocumentItem[] }>(`/public/documents${qs}`);
}

export function getPublicPartners() {
  return apiRequest<{ ok: boolean; partners: PublicPartnerItem[] }>("/public/partners");
}

export function getPublicMembershipPlans() {
  return apiRequest<{ ok: boolean; plans: PublicMembershipPlanItem[] }>("/public/membership-plans");
}

export function getPublicMembers() {
  return apiRequest<{ ok: boolean; members: PublicMemberItem[] }>("/public/members");
}

export function getPublicServices() {
  return apiRequest<{ ok: boolean; services: PublicServiceItem[] }>("/public/services");
}

export function getPublicInsights(category?: string) {
  const qs = category ? `?category=${encodeURIComponent(category)}` : "";
  return apiRequest<{ ok: boolean; articles: PublicInsightItem[] }>(`/public/insights${qs}`);
}

export function getPublicInsightBySlug(slug: string) {
  return apiRequest<{ ok: boolean; article: PublicInsightItem }>(`/public/insights/${encodeURIComponent(slug)}`);
}
