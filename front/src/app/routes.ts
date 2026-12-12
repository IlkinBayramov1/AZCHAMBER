/** Every page, its URL and its menu label. Change a URL here and all links update. */
export const ROUTES = {
  home: { path: "/", label: "Home" },
  about: { path: "/about", label: "About Us" },
  membership: { path: "/membership", label: "Membership" },
  services: { path: "/services", label: "Services" },
  trade: { path: "/business-trade", label: "Business & Trade" },
  invest: { path: "/invest", label: "Invest in Azerbaijan" },
  doing: { path: "/doing-business", label: "Doing Business" },
  events: { path: "/events", label: "Events" },
  insights: { path: "/insights", label: "News & Insights" },
  partners: { path: "/partnerships", label: "Partnerships" },
  sectors: { path: "/sectors", label: "Sectors" },
  resources: { path: "/resources", label: "Resources" },
  contact: { path: "/contact", label: "Contact" },
  portal: { path: "/member-portal", label: "Member Portal" },
  network: { path: "/country-network", label: "Country Network" },
} as const;

export type RouteKey = keyof typeof ROUTES;

/** Build a URL from a route key and optional section id, e.g. href("services", "request-a-service") */
export const href = (key: string, anchor?: string) => {
  const path = key in ROUTES ? ROUTES[key as RouteKey].path : key;
  return anchor ? `${path}#${anchor}` : path;
};

export const MAIN_NAV: RouteKey[] = ["about", "membership", "services", "trade", "invest", "doing", "insights", "events", "contact"];

/** Dropdown menus: [label, route key, section id, short description] */
export const MEGA: Partial<Record<RouteKey, { intro: string; links: [string, string, string, string][] }>> = {
  services: {
    intro: "Professional support for companies entering, growing in and trading with Azerbaijan.",
    links: [
      ["Service directory", "services", "service-directory", "All ten service categories"],
      ["How a request works", "services", "how-a-service-request-works", "From request to delivery"],
      ["Who delivers what", "services", "who-delivers-what", "AZ Chamber and licensed partners"],
      ["Request a service", "services", "request-a-service", "Submit your request online"],
    ],
  },
  trade: {
    intro: "Opportunities, partners and guidance for trade with and through Azerbaijan.",
    links: [
      ["Export and import guides", "trade", "export-and-import-guides", "Procedures, markets and logistics"],
      ["Trade corridors", "trade", "azerbaijan-s-trade-corridors", "Middle Corridor and North–South"],
      ["Opportunities board", "trade", "business-opportunities-board", "Verified trade needs"],
      ["Made in Azerbaijan", "trade", "made-in-azerbaijan", "Showcasing local producers"],
    ],
  },
  insights: {
    intro: "News, analysis and research on business in Azerbaijan and the region.",
    links: [
      ["What we publish", "insights", "what-we-publish", "News, analysis, research, press"],
      ["Research programme", "insights", "planned-research-programme", "Planned reports and surveys"],
      ["Resource library", "resources", "", "Guides, templates and reports"],
      ["Newsletter", "insights", "subscribe-to-the-newsletter", "Updates by email"],
    ],
  },
};

export const FOOTER_NAV: [string, RouteKey[]][] = [
  ["AZ Chamber", ["about", "membership", "portal", "contact"]],
  ["Business", ["services", "trade", "invest", "doing"]],
  ["Knowledge", ["insights", "resources", "events", "sectors"]],
  ["International", ["partners", "network"]],
];
