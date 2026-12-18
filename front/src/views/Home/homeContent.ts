import type { IconName } from "../../components/ui/Icon";

/** Link target: [route key, optional section id] */
export type Target = [string, string?];

export const TASKS: { icon: IconName; title: string; text: string; to: Target }[] = [
  { icon: "briefcase", title: "Apply for membership", text: "Five categories for professionals, companies and institutions.", to: ["apply"] },
  { icon: "doc", title: "Request a business service", text: "Market information, B2B introductions and help finding service providers.", to: ["/contact?inquiry-type=Business%20services", "contact-form"] },
  { icon: "ship", title: "Trade between the two countries", text: "Export and import guides for Hungary and Azerbaijan, buyer search and trade missions.", to: ["trade", "export-guides"] },
  { icon: "chart", title: "Invest in Hungary or Azerbaijan", text: "Sector briefings, introductions and referrals to the official investment agencies.", to: ["invest"] },
  { icon: "map", title: "Set up a company", text: "Basic steps for registering in Hungary or Azerbaijan, with contacts for lawyers and accountants.", to: ["doing"] },
  { icon: "calendar", title: "Attend an event", text: "Events in Budapest, some in Baku and online briefings.", to: ["events"] },
  { icon: "handshake", title: "Partner with us", text: "For associations, universities and organisations with ties to both countries.", to: ["partners"] },
  { icon: "book", title: "Find guides and reports", text: "Practical guides, templates and briefings on both markets.", to: ["resources"] },
];

export const CORRIDORS: { name: string; kind: string; text: string }[] = [
  { name: "Hungarian companies in Azerbaijan", kind: "Hungary to Azerbaijan", text: "Selling to, buying from or working in Azerbaijan. We share market information, arrange introductions and organise trade missions to Baku." },
  { name: "Azerbaijani companies in Hungary", kind: "Azerbaijan to Hungary", text: "Entering Hungary and, through it, the EU single market. We explain the first steps and put companies in touch with local partners and advisers." },
  { name: "Investment in both directions", kind: "Investment", text: "Projects in energy, agriculture, water management, ICT and manufacturing. We refer investors to HIPA in Hungary and AZPROMO in Azerbaijan." },
  { name: "Transit via the Middle Corridor", kind: "Logistics", text: "The rail, ferry and road route across the Caspian, the South Caucasus and Türkiye towards Central Europe. Relevant for freight forwarders, carriers and shippers." },
  { name: "Energy links", kind: "Energy", text: "MOL Group holds stakes in the Azeri–Chirag–Gunashli field and the Baku–Tbilisi–Ceyhan pipeline. A 2022 agreement plans a Black Sea power cable linking Azerbaijan, Georgia, Romania and Hungary." },
];

export const FAQ: [string, string][] = [
  ["What is AZCHAM?", "AZCHAM, the Azerbaijan Chamber of Commerce in Hungary, is an independent, non-profit business association registered in Hungary with an office in Budapest. It works on trade and investment between Hungary and Azerbaijan in both directions."],
  ["Is AZCHAM a government body?", "No. AZCHAM is a private membership association. It is not affiliated with the Hungarian Chamber of Commerce and Industry, the Azerbaijan Chamber of Commerce and Industry, either embassy or any state institution. We can refer members to official bodies such as HIPA, HEPA or AZPROMO."],
  ["Who can become a member?", "Hungarian and Azerbaijani companies of any size, companies from other countries active in this corridor, individual professionals, and institutions such as associations and universities. Each category has its own benefits."],
  ["Can companies from other countries join?", "Yes. International membership is for companies outside Hungary and Azerbaijan that trade, invest or plan to work between the two countries."],
  ["Are services included in membership?", "The member directory, networking and many events are included. Services such as market briefings or matchmaking programmes are quoted separately, usually at member rates."],
  ["Which languages do you work in?", "English, Hungarian and Azerbaijani. Ask us about the language of a particular event, and we can help members find interpreters for meetings."],
];
