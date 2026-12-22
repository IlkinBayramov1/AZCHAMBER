/** Every page, its URL and its menu label. Change a URL here and all links update. */
export const ROUTES = {
  home: { path: "/", label: "Home" },
  about: { path: "/about", label: "About us" },
  membership: { path: "/membership", label: "Membership" },
  apply: { path: "/apply", label: "Apply for membership" },
  members: { path: "/members", label: "All members" },
  services: { path: "/services", label: "Services" },
  trade: { path: "/business-trade", label: "Business & trade" },
  invest: { path: "/invest", label: "Investment" },
  doing: { path: "/doing-business", label: "Doing business" },
  events: { path: "/events", label: "Events" },
  insights: { path: "/insights", label: "News & insights" },
  partners: { path: "/partnerships", label: "Partnerships" },
  sectors: { path: "/sectors", label: "Sectors" },
  resources: { path: "/resources", label: "Resources" },
  contact: { path: "/contact", label: "Contact" },
  portal: { path: "/member-portal", label: "Member login" },
  network: { path: "/country-network", label: "Our network" },
  gallery: { path: "/gallery", label: "Gallery" },
} as const;

export type RouteKey = keyof typeof ROUTES;

/** Build a URL from a route key and optional section id, e.g. href("services", "service-directory") */
export const href = (key: string, anchor?: string) => {
  const path = key in ROUTES ? ROUTES[key as RouteKey].path : key;
  return anchor ? `${path}#${anchor}` : path;
};

export const MAIN_NAV: RouteKey[] = ["about", "membership", "services", "trade", "invest", "doing", "insights", "events", "contact"];

/** Dropdown menus: [label, route key, section id, short description] */
export const MEGA: Partial<Record<RouteKey, { intro: string; links: [string, string, string, string][] }>> = {
  membership: {
    intro: "Join a network of companies and professionals working between Hungary and Azerbaijan.",
    links: [
      ["All members", "members", "", "Browse the member directory"],
      ["Membership categories", "membership", "membership-categories", "Five categories and what they include"],
      ["How to apply", "membership", "how-to-apply", "Steps, documents and review"],
      ["Apply for membership", "apply", "", "Submit your application online"],
    ],
  },
  services: {
    intro: "Practical help for Hungarian companies working in Azerbaijan and Azerbaijani companies entering Hungary.",
    links: [
      ["Service directory", "services", "service-directory", "All ten service categories"],
      ["How a request works", "services", "how-a-service-request-works", "What happens after you ask"],
      ["Who delivers what", "services", "who-delivers-what", "AZCHAM and vetted providers"],
      ["Request a service", "/contact?inquiry-type=Business%20services", "contact-form", "Send your request through the Contact page"],
    ],
  },
  trade: {
    intro: "Partners, procedures and routes for trade between Hungary and Azerbaijan.",
    links: [
      ["Export guides", "trade", "export-guides", "Customs, documents and logistics"],
      ["Transport routes", "trade", "transport-routes-between-hungary-and-azerbaijan", "Middle Corridor and Budapest–Baku routes"],
      ["Opportunities board", "trade", "business-opportunities-board", "Trade requests from members"],
      ["Producer profiles", "trade", "producer-profiles", "Producers from both countries"],
    ],
  },
};

export const FOOTER_NAV: [string, RouteKey[]][] = [
  ["AZCHAM", ["about", "membership", "members", "portal", "contact"]],
  ["Business", ["services", "trade", "invest", "doing"]],
  ["Knowledge", ["insights", "gallery", "resources", "events", "sectors"]],
  ["International", ["partners", "network"]],
];
