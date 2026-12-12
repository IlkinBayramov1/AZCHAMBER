/** Split "a|b|c" into an array. */
export const s = (x: string) => x.split("|");
export const TBA = "To be announced";
/** URL-safe id from a heading. */
export const slug = (x: string) => x.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
