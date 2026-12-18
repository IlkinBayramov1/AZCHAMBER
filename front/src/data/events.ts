import type { ImgKey } from "./images";

/**
 * Events for /events and /events/:slug.
 *
 * IMPORTANT: these are SAMPLE events written to show the layout. Replace them with the
 * real programme (or load it from the API) before launch.
 *
 * Whether an event is upcoming or past is worked out from today's date, so the lists and
 * calendar stay correct without editing. Body: each string is a paragraph; an { img }
 * item places a photo between paragraphs.
 */
export type EventType = "Forum" | "Conference" | "Workshop" | "Networking" | "Roundtable" | "Webinar" | "Matchmaking";
export type EventBlock = string | { img: ImgKey; caption?: string };

export type ChamberEvent = {
  slug: string;
  title: string;
  date: string; // first day, ISO "2027-01-14"
  end?: string; // last day for multi-day events
  time: string; // "09:30–17:00", local time of the city (Budapest time for Online)
  city: string; // "Budapest", "Baku" or "Online"
  venue?: string;
  type: EventType;
  image: ImgKey;
  body: EventBlock[];
};

export const EVENT_TYPES: EventType[] = ["Forum", "Conference", "Workshop", "Networking", "Roundtable", "Webinar", "Matchmaking"];

export const EVENTS: ChamberEvent[] = [
  {
    slug: "members-networking-evening-december",
    title: "Members' networking evening",
    date: "2026-12-18", time: "18:30–21:00", city: "Budapest", venue: "Venue to be confirmed",
    type: "Networking", image: "team",
    body: [
      "An informal evening in Budapest for members and guests to meet, exchange contacts and hear short presentations from three member companies working between Hungary and Azerbaijan.",
      "The evening is open to members and invited guests. Places are limited, so please register in advance.",
    ],
  },
  {
    slug: "doing-business-in-azerbaijan-webinar",
    title: "Doing business in Azerbaijan: online briefing",
    date: "2027-01-14", time: "11:00–12:30", city: "Online",
    type: "Webinar", image: "boulevard",
    body: [
      "An online briefing for Hungarian companies considering Azerbaijan. The session covers company registration, taxation, banking in AZN, employment and customs in plain language, and explains where official bodies such as AZPROMO and the ASAN service centres fit in.",
      { img: "skyline" },
      "The briefing ends with questions from participants. It is general orientation, not legal or tax advice.",
    ],
  },
  {
    slug: "exporting-to-azerbaijan-workshop",
    title: "Exporting to Azerbaijan: practical workshop",
    date: "2027-01-27", time: "10:00–15:00", city: "Budapest", venue: "Venue to be confirmed",
    type: "Workshop", image: "meeting",
    body: [
      "A practical workshop for Hungarian producers preparing to sell in Azerbaijan. Sessions cover finding buyers and distributors, export documents, certification, pricing and payment terms.",
      "Participants work through their own products in small groups and leave with a short action plan. An interpreter can be arranged for participants who prefer to work in Hungarian.",
    ],
  },
  {
    slug: "b2b-matchmaking-day-agri-food",
    title: "B2B matchmaking day in Baku: agri-food",
    date: "2027-02-10", time: "09:30–17:00", city: "Baku", venue: "Venue to be confirmed",
    type: "Matchmaking", image: "agriculture",
    body: [
      "Pre-arranged one-to-one meetings in Baku between Hungarian agri-food and food processing companies and Azerbaijani buyers, distributors and producers. The day is part of AZCHAM's Budapest–Baku trade mission.",
      "Participants submit a short company profile in advance. The AZCHAM team matches companies, arranges interpreters where needed and shares the meeting schedule before the mission leaves Budapest.",
      { img: "containers", caption: "Meetings focus on supply, distribution and processing partnerships." },
    ],
  },
  {
    slug: "investment-roundtable-renewable-energy",
    title: "Investment roundtable: renewable energy",
    date: "2027-02-24", time: "14:00–17:00", city: "Budapest", venue: "Venue to be confirmed",
    type: "Roundtable", image: "wind",
    body: [
      "A closed-door discussion in Budapest between investors, project owners, engineering firms and professional advisers on solar and wind projects in Azerbaijan and on the planned Black Sea electricity cable linking Azerbaijan, Georgia, Romania and Hungary.",
      "Places are limited to keep the discussion focused. Participation is confirmed by the AZCHAM team after registration.",
    ],
  },
  {
    slug: "logistics-and-corridors-conference",
    title: "Middle Corridor logistics conference",
    date: "2027-03-11", time: "09:00–17:30", city: "Budapest", venue: "Venue to be confirmed",
    type: "Conference", image: "port",
    body: [
      "A one-day conference in Budapest on moving goods between Central Europe and the Caspian region along the Middle Corridor. It is aimed at logistics companies, shippers, forwarders and manufacturers in Hungary and Azerbaijan.",
      { img: "ship" },
      "Panels will cover routes through Georgia and Türkiye, transit and customs procedures at the EU border, rail and ferry connections across the Caspian Sea, and the services companies need along the way.",
    ],
  },
  {
    slug: "annual-business-forum-2027",
    title: "AZCHAM annual business forum",
    date: "2027-04-20", end: "2027-04-21", time: "09:00–18:00", city: "Budapest", venue: "Venue to be confirmed",
    type: "Forum", image: "conference",
    body: [
      "The main yearly meeting of AZCHAM members and guests in Budapest. Companies from Hungary, Azerbaijan and other countries meet to discuss trade and investment between the two countries.",
      { img: "stage", caption: "Plenary sessions, sector panels and B2B meetings over two days." },
      "The programme will include plenary sessions, panels on energy, agriculture, ICT and logistics, a B2B meeting area and an evening reception. The full agenda will be published here.",
    ],
  },
  {
    slug: "international-business-breakfast-december",
    title: "Business breakfast in Budapest",
    date: "2026-12-03", time: "08:30–10:00", city: "Budapest",
    type: "Networking", image: "office",
    body: [
      "A morning meeting for Azerbaijani companies and representatives already working in Hungary, with a short briefing on registering a company in Hungary and selling into the EU single market, followed by time for networking.",
      "Materials from the briefing are available to members in the Member Portal.",
    ],
  },
  {
    slug: "eu-sustainability-requirements-workshop",
    title: "EU sustainability requirements for suppliers",
    date: "2026-11-19", time: "10:00–13:00", city: "Online",
    type: "Workshop", image: "wind",
    body: [
      "An online introduction for Azerbaijani companies that supply, or plan to supply, buyers in Hungary and other EU countries. It explained the sustainability information EU buyers increasingly ask their suppliers for.",
      "The workshop covered typical buyer questionnaires, simple first steps for small companies and where to find official guidance.",
    ],
  },
  {
    slug: "members-networking-evening-november",
    title: "Members' networking evening",
    date: "2026-11-05", time: "18:30–21:00", city: "Budapest",
    type: "Networking", image: "team",
    body: [
      "An informal evening in Budapest for members and guests, with short presentations from member companies.",
    ],
  },
  {
    slug: "agri-food-export-roundtable",
    title: "Agri-food roundtable: Hungary and Azerbaijan",
    date: "2026-10-15", time: "14:00–16:30", city: "Budapest",
    type: "Roundtable", image: "agriculture",
    body: [
      "A discussion in Budapest between Hungarian and Azerbaijani producers, food processors, exporters and logistics companies on certification, cold chain transport and finding partners in each other's markets.",
      { img: "industry" },
      "Points raised in the discussion will shape the programme of the agri-food matchmaking day planned for the Budapest–Baku trade mission.",
    ],
  },
  {
    slug: "launch-reception",
    title: "AZCHAM launch reception",
    date: "2026-09-24", time: "19:00–21:30", city: "Budapest",
    type: "Forum", image: "hero2",
    body: [
      "A reception in Budapest to introduce AZCHAM to Hungarian and Azerbaijani companies, professionals and guests, with an overview of the membership programme and services.",
    ],
  },
];

/** Today as "YYYY-MM-DD" in local time. */
export const todayIso = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

/** An event is upcoming until its last day has passed. */
export const isUpcoming = (e: ChamberEvent, today = todayIso()) => (e.end ?? e.date) >= today;

const CATEGORY_TO_TYPE: Record<string, EventType> = {
  Forums: "Forum",
  Forum: "Forum",
  Conference: "Conference",
  Conferences: "Conference",
  Training: "Workshop",
  Workshop: "Workshop",
  Workshops: "Workshop",
  Networking: "Networking",
  Roundtable: "Roundtable",
  Webinar: "Webinar",
  Matchmaking: "Matchmaking",
  Delegations: "Conference",
};

/** Maps a backend Event record to the ChamberEvent display model. */
export function mapApiEvent(ev: {
  id: string;
  title: string;
  category: string;
  summary: string;
  location?: string | null;
  eventDate?: string | null;
  createdAt: string;
}): ChamberEvent {
  const dateSource = ev.eventDate || ev.createdAt;
  const isoDate = dateSource ? dateSource.slice(0, 10) : todayIso();
  return {
    slug: `db-${ev.id}`,
    title: ev.title,
    date: isoDate,
    time: "10:00–12:00",
    city: ev.location || "Budapest",
    type: CATEGORY_TO_TYPE[ev.category] ?? "Forum",
    image: "conference",
    body: [ev.summary],
  };
}
