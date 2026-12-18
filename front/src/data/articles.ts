import type { ImgKey } from "./images";

/**
 * News and articles for /insights and /insights/:slug.
 *
 * IMPORTANT: these are SAMPLE articles written to show the layout. They describe no real
 * events and contain no statistics. Replace them with published articles (or load them
 * from the API) before launch.
 *
 * Body: each string is a paragraph; an { img } item places a photo between paragraphs.
 */
export type ArticleCategory = "News" | "Analysis" | "Research" | "Press";
export type ArticleBlock = string | { img: ImgKey; caption?: string };

export type Article = {
  slug: string;
  title: string;
  date: string; // ISO date, e.g. "2026-12-01"
  category: ArticleCategory;
  image: ImgKey;
  body: ArticleBlock[];
};

export const ARTICLE_CATEGORIES: ArticleCategory[] = ["News", "Analysis", "Research", "Press"];

export const ARTICLES: Article[] = [
  {
    slug: "az-chamber-opens-membership-applications",
    title: "AZCHAM opens membership applications",
    date: "2026-12-08",
    category: "News",
    image: "team",
    body: [
      "AZCHAM has opened applications for all five membership categories: Individual, SME, Corporate, International and Institutional. Companies and professionals in Hungary, Azerbaijan and other countries can apply online and track their application through the Member Portal.",
      "Each application is reviewed by the membership team in Budapest, which checks the company's registration and main details before a decision is made. Approved members receive a directory profile, access to events and introductions to other members.",
      { img: "meeting", caption: "Applications are reviewed by the membership team." },
      "Companies unsure which category fits them can contact the secretariat in English, Hungarian or Azerbaijani. The team will advise on the right option and the documents needed.",
    ],
  },
  {
    slug: "middle-corridor-what-it-means-for-exporters",
    title: "The Middle Corridor: what it means for exporters",
    date: "2026-11-27",
    category: "Analysis",
    image: "ship",
    body: [
      "The Middle Corridor links Central Asia and the Caspian region with Europe through Azerbaijan, Georgia and Türkiye. For companies trading between Hungary and Azerbaijan it is one of the main overland and sea routes for goods.",
      "For exporters in both countries, the practical questions are reliability, transit time and the number of handovers between rail, ferry and road. Goods entering Hungary also cross the EU customs border, so documents need to be ready before the shipment leaves. Planning the route with an experienced forwarder reduces delays at each border.",
      { img: "port", caption: "Caspian ports connect rail and ferry services on the route." },
      "AZCHAM can introduce members to logistics companies working on the corridor and point them to guidance on customs procedures in Hungary and Azerbaijan.",
    ],
  },
  {
    slug: "doing-business-guide-published",
    title: "New guides to doing business in Azerbaijan and Hungary",
    date: "2026-11-18",
    category: "News",
    image: "boulevard",
    body: [
      "A new Doing Business section on the AZCHAM website gives companies an overview of both markets. Hungarian companies can read about starting a business in Azerbaijan, and Azerbaijani companies about setting up in Hungary and selling into the EU.",
      "The guides cover company registration, taxation, banking, employment, customs and visas. Each topic is general orientation only. Readers should confirm details with official bodies, such as HIPA in Hungary or AZPROMO in Azerbaijan, or with licensed advisers before acting.",
      { img: "skyline" },
      "The guides will be updated as rules change. Members can suggest topics they would like to see covered.",
    ],
  },
  {
    slug: "regions-in-focus-ganja",
    title: "Regions in focus: Ganja and its business community",
    date: "2026-11-06",
    category: "Analysis",
    image: "industry",
    body: [
      "Most Hungarian companies that look at Azerbaijan start in Baku. This first article in the Regions in focus series looks at Ganja, Azerbaijan's second-largest city, and what it offers companies looking beyond the capital.",
      "The city and its surroundings combine industry, food processing and farming, which creates demand for machinery, water management, agricultural know-how and logistics services. These are areas where Hungarian suppliers already have experience. Universities in the city supply graduates for local employers.",
      { img: "factory", caption: "Processing and manufacturing are part of the region's economy." },
      "Future articles in the series will cover other economic regions of Azerbaijan, and Hungarian regions outside Budapest for Azerbaijani investors.",
    ],
  },
  {
    slug: "business-confidence-survey-launch",
    title: "Business confidence survey: call for participants",
    date: "2026-10-22",
    category: "Research",
    image: "office",
    body: [
      "AZCHAM is preparing its first business confidence survey. It will ask member companies how they assess current conditions for doing business between Hungary and Azerbaijan, and what they expect in the coming months.",
      "The survey will take around ten minutes to complete and will be available in English, Hungarian and Azerbaijani. Answers are confidential and results will be published only in aggregate, with the methodology explained alongside them.",
      "Members who would like to take part can register their interest through the Member Portal.",
    ],
  },
  {
    slug: "agri-food-exports-opportunities",
    title: "Agri-food trade between Hungary and Azerbaijan: where to start",
    date: "2026-10-09",
    category: "Analysis",
    image: "agriculture",
    body: [
      "Agriculture and food processing are sectors where both countries have something to offer. Azerbaijani producers grow fruit, hazelnuts, tea and vegetables. Hungarian companies bring experience in seeds, animal breeding, food processing equipment and irrigation.",
      "Buyers in Hungary and the rest of the EU ask for certification, traceability and consistent quality. Azerbaijani producers who prepare these early find it easier to work with EU distributors. Hungarian suppliers entering Azerbaijan need local partners who know the regions and the registration rules for their products.",
      { img: "wind" },
      "AZCHAM is planning an agri-food matchmaking day in Baku as part of its Budapest–Baku trade mission. Members interested in taking part can contact the secretariat.",
    ],
  },
  {
    slug: "statement-on-editorial-standards",
    title: "Our editorial standards",
    date: "2026-09-30",
    category: "Press",
    image: "stage",
    body: [
      "AZCHAM publishes news, analysis and research for companies working between Hungary and Azerbaijan. Every statistic we publish shows its source and the period it covers.",
      "AZCHAM is an independent business association, not a government body, and its analysis does not speak for either government. Sponsored content is always clearly labelled. Content is reviewed before publication, and corrections are published openly.",
      "Journalists can contact the secretariat in Budapest for statements, interviews and background information.",
    ],
  },
  {
    slug: "trade-mission-programme-announced",
    title: "Trade mission programme in preparation",
    date: "2026-09-15",
    category: "News",
    image: "conference",
    body: [
      "AZCHAM is preparing a programme of trade missions between Budapest and Baku. Hungarian companies will travel to Azerbaijan, and Azerbaijani delegations will be received in Hungary.",
      "Each mission will include a market briefing, company visits and pre-arranged one-to-one meetings, with interpreters where needed. Participating companies will receive a mission report and help with follow-up.",
      { img: "team" },
      "The mission calendar will be published on the website and in the newsletter as dates are confirmed.",
    ],
  },
  {
    slug: "logistics-sector-study",
    title: "Logistics study: scope and approach",
    date: "2026-08-28",
    category: "Research",
    image: "containers",
    body: [
      "A planned AZCHAM study will look at how goods move between Hungary and Azerbaijan: the main routes, transit times, border procedures and the services companies use along the way.",
      "The study will draw on official sources from both countries, interviews with logistics companies and shippers, and a review of existing research. Every figure will be published with its source and date.",
      "Logistics companies and shippers who would like to contribute can contact the research team through the secretariat.",
    ],
  },
];
