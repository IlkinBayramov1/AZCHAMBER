import { IMG } from "../data/images";

export type RichBodyBlock = string | { img: string; caption?: string };

export const COVER_ALLOWED_EXT = [".png", ".jpg", ".jpeg", ".webp"] as const;
export const COVER_MAX_BYTES = 5 * 1024 * 1024;
export const COVER_IMAGE_KEYS = Object.keys(IMG);

/** Serialize structured body paragraphs and inline figure blocks for multiline editing. */
export function richBodyToText(body: RichBodyBlock[]): string {
  return body
    .map((block) => {
      if (typeof block === "string") return block;
      return block.caption ? `[image:${block.img}|${block.caption}]` : `[image:${block.img}]`;
    })
    .join("\n\n");
}

/** Parse multiline textarea text (with optional [image:key|caption] lines) back into a JSON array string. */
export function textToRichBodyJson(raw: string): string {
  const blocks: RichBodyBlock[] = raw
    .split(/\r?\n\r?\n/)
    .map((chunk) => chunk.trim())
    .filter(Boolean)
    .map((chunk) => {
      const m = /^\[image:([a-z0-9_-]+)(?:\|([^\]]+))?\]$/i.exec(chunk);
      if (m) {
        return m[2] ? { img: m[1].trim(), caption: m[2].trim() } : { img: m[1].trim() };
      }
      return chunk;
    });
  return JSON.stringify(blocks);
}

/** Validate an uploaded image file (PNG/JPG/WEBP up to maxBytes). Returns an error string or null. */
export function validateCoverImage(file: File, maxBytes: number = COVER_MAX_BYTES): string | null {
  const lower = file.name.toLowerCase();
  if (!COVER_ALLOWED_EXT.some((ext) => lower.endsWith(ext))) {
    return "Only PNG, JPG, or WEBP cover images are supported.";
  }
  if (file.size > maxBytes) {
    const limitMb = Math.round(maxBytes / (1024 * 1024));
    return `Image file exceeds the ${limitMb} MB limit.`;
  }
  return null;
}

/** Convert a URL slug into a readable title fallback for SSR metadata. */
export function slugToTitle(slug: string, fallback: string): string {
  const words = slug.split("-").filter(Boolean);
  if (!words.length) return fallback;
  return words.map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
}

/** Build multipart FormData payload shared by Admin & Member Portal insight editors. */
export function buildInsightFormData(fields: {
  title: string;
  slug?: string;
  category: string;
  date: string;
  imageKey: string;
  bodyJson: string;
  published: boolean;
  removeImage?: boolean;
  image?: File | null;
}) {
  const fd = new FormData();
  fd.append("title", fields.title.trim());
  if (fields.slug?.trim()) {
    fd.append("slug", fields.slug.trim());
  }
  fd.append("category", fields.category);
  fd.append("date", fields.date);
  fd.append("imageKey", fields.imageKey);
  fd.append("body", fields.bodyJson);
  fd.append("published", String(fields.published));
  fd.append("removeImage", String(Boolean(fields.removeImage)));
  if (fields.image) {
    fd.append("image", fields.image);
  }
  return fd;
}

/** Build multipart FormData payload shared by Admin & Member Portal event editors. */
export function buildEventFormData(fields: {
  title: string;
  slug?: string;
  type: string;
  date: string;
  end?: string | null;
  time: string;
  city: string;
  venue?: string | null;
  imageKey: string;
  bodyJson: string;
  published: boolean;
  removeImage?: boolean;
  image?: File | null;
}) {
  const fd = new FormData();
  fd.append("title", fields.title.trim());
  if (fields.slug?.trim()) {
    fd.append("slug", fields.slug.trim());
  }
  fd.append("type", fields.type);
  fd.append("date", fields.date);
  if (fields.end?.trim()) {
    fd.append("end", fields.end.trim());
  }
  fd.append("time", fields.time.trim());
  fd.append("city", fields.city.trim());
  if (fields.venue?.trim()) {
    fd.append("venue", fields.venue.trim());
  }
  fd.append("imageKey", fields.imageKey);
  fd.append("body", fields.bodyJson);
  fd.append("published", String(fields.published));
  fd.append("removeImage", String(Boolean(fields.removeImage)));
  if (fields.image) {
    fd.append("image", fields.image);
  }
  return fd;
}
