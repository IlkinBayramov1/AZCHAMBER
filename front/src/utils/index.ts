/** Split "a|b|c" into an array. */
export const s = (x: string) => x.split("|");
export const TBA = "To be announced";
/** URL-safe id from a heading. */
export const slug = (x: string) => x.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
/** "2026-12-08" → "8 December 2026". Parsed as a calendar date so time zones never shift the day. */
export const formatDate = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-GB", {
    day: "numeric", month: "long", year: "numeric", timeZone: "UTC",
  });
};
/** "8 December 2026", or "20–21 April 2027" / "30 April – 2 May 2027" for multi-day events. */
export const formatDateRange = (start: string, end?: string) => {
  if (!end || end === start) return formatDate(start);
  const [y1, m1] = start.split("-");
  const [y2, m2] = end.split("-");
  const day = (iso: string) => Number(iso.slice(8));
  if (y1 === y2 && m1 === m2) return `${day(start)}–${formatDate(end)}`;
  if (y1 === y2) return `${formatDate(start).replace(` ${y1}`, "")} – ${formatDate(end)}`;
  return `${formatDate(start)} – ${formatDate(end)}`;
};
