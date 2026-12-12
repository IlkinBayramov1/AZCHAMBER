import PageLayout from "../../layouts/PageLayout/PageLayout";
import { s, TBA } from "../../utils";
import type { Block } from "../../types";
import "./Trade.css";

const blocks: Block[] = [
  { t: "intro", eyebrow: "Business & trade", h: "Trade with Azerbaijan — and through it",
    lead: "Azerbaijan is both a market of its own and a transit hub between Europe, Central Asia, Russia, Iran and Türkiye. We help companies use both.",
    p: [
      "Whether you want to export Azerbaijani products, import into Azerbaijan or route goods through the Caspian, success depends on the right partners and on understanding procedures before goods move.",
      "This section brings together trade opportunities, import and export guides, partner search, trade missions and the Business Opportunities Board, where companies publish verified trade needs.",
    ],
    facts: [["Main port", "Port of Baku, Alat"], ["Key routes", "Middle Corridor · North–South"], ["Rail link to Türkiye", "Baku–Tbilisi–Kars"], ["Currency", "Azerbaijani manat (AZN)"]] },

  { t: "cards", tone: "grey", eyebrow: "Opportunities", h: "Types of trade opportunities", cols: 3,
    items: [
      { icon: "ship", title: "Import opportunities", text: "Foreign suppliers finding buyers, distributors and agents in Azerbaijan." },
      { icon: "globe", title: "Export opportunities", text: "Azerbaijani producers finding buyers and distributors abroad." },
      { icon: "truck", title: "Distribution", text: "Distribution and agency agreements for consumer and industrial products." },
      { icon: "factory", title: "Supply & sourcing", text: "Reliable suppliers of raw materials, components and services." },
      { icon: "handshake", title: "Joint ventures", text: "Partnerships combining foreign know-how with local presence." },
      { icon: "briefcase", title: "Manufacturing partnerships", text: "Contract manufacturing and joint production in industrial parks." },
    ] },

  { t: "tabs", eyebrow: "Guides", h: "Export and import guides", d: "General orientation. For specific cases, our team refers you to licensed customs and legal professionals.",
    items: [
      { label: "Export from Azerbaijan", title: "Exporting Azerbaijani products", img: "agriculture", text: "Azerbaijan exports energy products and a growing range of non-oil goods, including fruit and vegetables, hazelnuts, other agricultural products, chemicals and processed food.", points: ["Assessing export readiness and capacity", "Selecting target markets", "Export procedures and documentation", "Certification and product standards", "Logistics and transport options", "Pricing, payment terms and Incoterms"] },
      { label: "Import to Azerbaijan", title: "Importing into Azerbaijan", img: "containers", text: "Foreign suppliers entering the market need to understand customs procedures, taxes on import, product requirements and how distribution works locally.", points: ["Customs declaration and clearance", "Import duties and VAT on import", "Product certification requirements", "Finding distributors and agents", "Local market research", "Labelling and language requirements"] },
      { label: "Transit & logistics", title: "Using Azerbaijan as a transit hub", img: "port", text: "Goods moving between China, Central Asia and Europe, or between Russia and Iran, can transit Azerbaijan by rail, road and Caspian ferry.", points: ["Middle Corridor routing", "North–South Corridor routing", "Port of Baku at Alat", "Alat Free Economic Zone", "Freight forwarders and logistics partners", "Warehousing and consolidation"] },
    ] },

  { t: "explorer", tone: "ivory", eyebrow: "Connectivity", h: "Azerbaijan's trade corridors",
    items: [
      { label: "Middle Corridor", title: "Middle Corridor (Trans-Caspian route)", img: "ship", text: "Connects China and Central Asia with Europe via the Caspian Sea, Azerbaijan, Georgia and Türkiye.", points: ["Caspian ferry and rail connections", "Transit via the Port of Baku", "Onward rail to Georgia and Türkiye", "Alternative to northern and maritime routes"] },
      { label: "North–South Corridor", title: "International North–South Transport Corridor", img: "containers", text: "Links Russia and Northern Europe with Iran, the Gulf and South Asia, with Azerbaijan along the western Caspian shore.", points: ["Road and rail through Azerbaijan", "Connection to Iranian ports", "Access to Gulf and South Asian markets"] },
      { label: "Caspian connectivity", title: "Caspian Sea connectivity", img: "port", text: "Ferry and cargo links connect Azerbaijan with Kazakhstan and Turkmenistan across the Caspian Sea.", points: ["Ferry connections", "Container and bulk shipping", "Link to Central Asian rail networks"] },
      { label: "Regional logistics", title: "Regional logistics networks", img: "industry", text: "Logistics hubs, industrial parks and warehousing around Baku and in the regions support consolidation and distribution.", points: ["Logistics centres near Baku", "Industrial parks", "Warehousing", "Freight forwarding"] },
    ] },

  { t: "form", eyebrow: "Find a partner", h: "Find a business partner", d: "Search the business directory by company, industry, country, product or service. Contact requests are sent through AZ Chamber.",
    fields: s("Company name|Industry|Country|Product|Service|Business type"),
    options: { "Business type": s("Manufacturer|Distributor|Wholesaler|Retailer|Service provider|Exporter|Importer"), Industry: s("Agriculture & Food|Energy|Construction|Chemicals|Textiles|ICT|Logistics|Other") },
    cta: "Search the directory" },

  { t: "process", tone: "grey", eyebrow: "Trade missions", h: "How a trade mission works", d: "AZ Chamber organises outgoing and incoming trade missions, alone or with partners.",
    items: [
      { title: "Announcement", text: "We announce the mission, destination, sectors and participation conditions on the website and by newsletter." },
      { title: "Application", text: "Companies apply with a short profile and the type of partners they are looking for." },
      { title: "Preparation", text: "We research the market and arrange one-to-one meetings with suitable companies at the destination." },
      { title: "Mission", text: "Delegates attend briefings, company visits and pre-arranged B2B meetings." },
      { title: "Report & follow-up", text: "We publish a mission report and help participants follow up on promising contacts." },
    ] },

  { t: "table", eyebrow: "Calendar", h: "Trade mission calendar", head: s("Mission|Direction|Sectors|Dates|Status"),
    rows: [["Trade mission programme", "Outgoing & incoming", "Multi-sector", TBA, "Calendar to be published"]] },

  { t: "filter", tone: "ivory", eyebrow: "Opportunities", h: "Business opportunities board", d: "Companies post verified trade needs. Every listing is moderated before publication. Below are the listing formats.",
    cats: s("Distribution|Supply|Investment|Products|Manufacturing"),
    items: [
      { cat: "Distribution", title: "Looking for distributors", text: "A producer seeks distributors or agents in a target market.", meta: "Listing format" },
      { cat: "Supply", title: "Looking for suppliers", text: "A buyer seeks reliable suppliers of products, materials or services.", meta: "Listing format" },
      { cat: "Investment", title: "Seeking investors", text: "A company or project seeks equity or strategic investment.", meta: "Listing format" },
      { cat: "Products", title: "Offering products", text: "A manufacturer presents products available for export or local sale.", meta: "Listing format" },
      { cat: "Manufacturing", title: "Seeking manufacturing partners", text: "A company seeks contract manufacturing or joint production.", meta: "Listing format" },
      { cat: "Distribution", title: "Joint venture partner", text: "A company seeks a partner to establish a joint venture.", meta: "Listing format" },
    ] },

  { t: "split", eyebrow: "Showcase", h: "Made in Azerbaijan", img: "agriculture",
    p: ["Made in Azerbaijan presents Azerbaijani producers and their products to international buyers — an additional international sales channel for local companies.", "Each producer profile shows the product catalogue, export markets, certifications, minimum order quantity, production capacity and contact details."],
    points: ["Food & Agriculture", "Beverages", "Textiles", "Carpets & Handicrafts", "Industrial Products", "Chemicals", "Construction Materials", "Cosmetics", "Furniture", "Technology Products"] },

  { t: "accordion", eyebrow: "FAQ", h: "Trade questions",
    items: [
      ["Can AZ Chamber clear my goods through customs?", "No. Customs clearance is carried out by licensed customs brokers. We guide you and refer you to qualified partners."],
      ["How are opportunity listings verified?", "Our team checks the company and the content of each listing before it is published."],
      ["Can non-members post opportunities?", "Posting is planned primarily for members; non-members may be able to post with a listing fee."],
      ["Do you issue Certificates of Origin?", "Only where legally permitted. Until then, we provide information and refer companies to authorised bodies."],
    ] },
];

export default function Trade() {
  return <PageLayout className="page--trade" nav="Business & Trade" title="Business & Trade" eyebrow="Trade & export" img="port"
    intro="Opportunities, partners and guidance for importing to, exporting from and trading through Azerbaijan." blocks={blocks} />;
}
