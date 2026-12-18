import type { IconName } from "../components/ui/Icon";

/**
 * Public member list, used by the All Members page and the home page showcase.
 *
 * IMPORTANT: these are SAMPLE listings, not real members. While MEMBERS_ARE_SAMPLES
 * is true, both places show a notice saying so. Replace MEMBERS with the verified
 * member list (or load it from the API) and set the flag to false.
 */
export const MEMBERS_ARE_SAMPLES = true;

export type Member = {
  name: string;
  sector: Sector;
  country: string;
  city?: string;
  tier: "Individual" | "SME" | "Corporate" | "International" | "Institutional";
  since: number;
  text: string;
  website?: string;
  /** Logo file, e.g. "/logos/caspian-freight.svg" (put files in front/public/logos).
   *  Without one, the directory shows a typeset placeholder with the sector icon. */
  logo?: string;
};

export const SECTORS = [
  "Agriculture & Food",
  "Construction",
  "Consulting",
  "Education",
  "Energy",
  "Finance",
  "ICT",
  "Legal",
  "Logistics",
  "Manufacturing",
  "Tourism",
  "Trade",
] as const;
export type Sector = (typeof SECTORS)[number];

/** One icon per sector, shown in place of a logo. */
export const SECTOR_ICON: Record<Sector, IconName> = {
  "Agriculture & Food": "leaf",
  Construction: "building",
  Consulting: "briefcase",
  Education: "book",
  Energy: "bolt",
  Finance: "chart",
  ICT: "cpu",
  Legal: "scale",
  Logistics: "truck",
  Manufacturing: "factory",
  Tourism: "map",
  Trade: "ship",
};

export const MEMBERS: Member[] = [
  { name: "Caspian Freight Solutions", logo: "/logos/caspian-freight-solutions.svg", sector: "Logistics", country: "Azerbaijan", city: "Baku", tier: "Corporate", since: 2026, text: "Freight forwarder running rail and road shipments between Baku and Central Europe along the Middle Corridor." },
  { name: "Absheron Agro Group", logo: "/logos/absheron-agro-group.svg", sector: "Agriculture & Food", country: "Azerbaijan", city: "Baku", tier: "Corporate", since: 2026, text: "Grows and stores fruit and vegetables and is looking for buyers in Hungary and the wider EU." },
  { name: "Ganja Textile Works", logo: "/logos/ganja-textile-works.svg", sector: "Manufacturing", country: "Azerbaijan", city: "Ganja", tier: "SME", since: 2026, text: "Makes cotton yarn and finished textiles and wants to supply clothing makers in Hungary." },
  { name: "Baku Digital Labs", logo: "/logos/baku-digital-labs.svg", sector: "ICT", country: "Azerbaijan", city: "Baku", tier: "SME", since: 2026, text: "Software company that develops web and mobile applications and works with clients in Hungary." },
  { name: "Silk Route Trading House", logo: "/logos/silk-route-trading-house.svg", sector: "Trade", country: "Hungary", city: "Budapest", tier: "SME", since: 2026, text: "Imports Azerbaijani dried fruit, nuts and preserves and distributes them to shops in Hungary." },
  { name: "Kura Valley Foods", logo: "/logos/kura-valley-foods.svg", sector: "Agriculture & Food", country: "Azerbaijan", city: "Mingachevir", tier: "SME", since: 2026, text: "Produces juices, jams and preserves and uses Hungarian food-processing equipment." },
  { name: "Tbilisi Transit Partners", logo: "/logos/tbilisi-transit-partners.svg", sector: "Logistics", country: "Hungary", city: "Debrecen", tier: "SME", since: 2026, text: "Hungarian logistics company that moves goods between Hungary and Azerbaijan by road and rail through Georgia." },
  { name: "Steppe Energy Services", logo: "/logos/steppe-energy-services.svg", sector: "Energy", country: "Hungary", city: "Szeged", tier: "Corporate", since: 2026, text: "Provides engineering and equipment for oil and gas fields and is bidding for work in Azerbaijan." },
  { name: "Shirvan Solar", logo: "/logos/shirvan-solar.svg", sector: "Energy", country: "Azerbaijan", city: "Shamakhi", tier: "SME", since: 2026, text: "Designs and installs commercial solar systems and sources some panels and inverters from EU suppliers." },
  { name: "Alat Industrial Supplies", logo: "/logos/alat-industrial-supplies.svg", sector: "Manufacturing", country: "Azerbaijan", city: "Alat", tier: "SME", since: 2026, text: "Supplies industrial components and maintenance parts to plants in the Alat free trade zone." },
  { name: "Novruz Consulting", logo: "/logos/novruz-consulting.svg", sector: "Consulting", country: "Hungary", city: "Budapest", tier: "Individual", since: 2026, text: "Azerbaijani-run consultancy in Budapest that helps Azerbaijani companies set up in Hungary." },
  { name: "Caucasus Legal Advisers", logo: "/logos/caucasus-legal-advisers.svg", sector: "Legal", country: "Azerbaijan", city: "Baku", tier: "SME", since: 2026, text: "Law firm advising foreign companies, including Hungarian ones, on company formation and contracts in Azerbaijan." },
  { name: "Lankaran Tea Estates", logo: "/logos/lankaran-tea-estates.svg", sector: "Agriculture & Food", country: "Azerbaijan", city: "Lankaran", tier: "SME", since: 2026, text: "Grows and packs black tea and is looking for importers in Hungary." },
  { name: "Gulf Bridge Investments", logo: "/logos/gulf-bridge-investments.svg", sector: "Finance", country: "Hungary", city: "Budapest", tier: "SME", since: 2026, text: "Investment advisory firm that helps Hungarian investors assess projects in Azerbaijan." },
  { name: "Shaki Heritage Hotels", logo: "/logos/shaki-heritage-hotels.svg", sector: "Tourism", country: "Azerbaijan", city: "Shaki", tier: "SME", since: 2026, text: "Runs small hotels and cultural tours in Shaki and works with Hungarian tour operators." },
  { name: "Samarkand Cotton Trade", logo: "/logos/samarkand-cotton-trade.svg", sector: "Trade", country: "Hungary", city: "Kecskemét", tier: "SME", since: 2026, text: "Buys cotton and yarn from Azerbaijan and Central Asia for textile makers in Hungary." },
  { name: "Karabakh Build Group", logo: "/logos/karabakh-build-group.svg", sector: "Construction", country: "Azerbaijan", city: "Aghdam", tier: "Corporate", since: 2026, text: "Construction company working on reconstruction projects and looking for Hungarian engineering partners." },
  { name: "Guba Orchards Cooperative", logo: "/logos/guba-orchards-cooperative.svg", sector: "Agriculture & Food", country: "Azerbaijan", city: "Guba", tier: "Institutional", since: 2026, text: "Cooperative of apple growers interested in Hungarian orchard technology and cold storage." },
  { name: "Danube Machinery Export", logo: "/logos/danube-machinery-export.svg", sector: "Manufacturing", country: "Hungary", city: "Győr", tier: "Corporate", since: 2026, text: "Makes agricultural and food-processing machinery and sells it to farms and plants in Azerbaijan." },
  { name: "Apsheron Business School", logo: "/logos/apsheron-business-school.svg", sector: "Education", country: "Azerbaijan", city: "Baku", tier: "Institutional", since: 2026, text: "Business school offering management courses and planning exchanges with Hungarian universities." },
  { name: "Caspian Port Services", logo: "/logos/caspian-port-services.svg", sector: "Logistics", country: "Azerbaijan", city: "Alat", tier: "Corporate", since: 2026, text: "Handles containers and warehousing at the port of Baku in Alat, including cargo bound for Europe." },
  { name: "Milano Design Supply", logo: "/logos/milano-design-supply.svg", sector: "Construction", country: "Hungary", city: "Székesfehérvár", tier: "SME", since: 2026, text: "Supplies building materials and interior finishes and exports to developers in Baku." },
  { name: "Ganja Fintech Hub", logo: "/logos/ganja-fintech-hub.svg", sector: "Finance", country: "Azerbaijan", city: "Ganja", tier: "SME", since: 2026, text: "Builds payment and accounting software for small businesses and is looking for an EU partner." },
  { name: "Thames Trade Advisory", logo: "/logos/thames-trade-advisory.svg", sector: "Consulting", country: "Hungary", city: "Pécs", tier: "SME", since: 2026, text: "Export consultancy that helps Hungarian SMEs find buyers and distributors in Azerbaijan." },
];
