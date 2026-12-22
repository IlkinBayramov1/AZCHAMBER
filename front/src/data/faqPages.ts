export const FAQ_PAGES = [
  { key: "home", label: "Home" },
  { key: "about", label: "About us" },
  { key: "membership", label: "Membership" },
  { key: "services", label: "Services" },
  { key: "trade", label: "Business & trade" },
  { key: "invest", label: "Investment" },
  { key: "doing-business", label: "Doing business" },
  { key: "partnerships", label: "Partnerships" },
  { key: "sectors", label: "Sectors" },
  { key: "resources", label: "Resources" },
  { key: "country-network", label: "Our network" },
  { key: "events", label: "Events" },
  { key: "contact", label: "Contact" },
] as const;

export type FaqPageKey = (typeof FAQ_PAGES)[number]["key"];

export const FAQ_PAGE_LABEL: Record<string, string> = Object.fromEntries(
  FAQ_PAGES.map((p) => [p.key, p.label])
);
