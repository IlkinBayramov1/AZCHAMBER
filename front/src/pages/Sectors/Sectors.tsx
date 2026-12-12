import PageLayout from "../../layouts/PageLayout/PageLayout";
import { s } from "../../utils";
import type { Block } from "../../types";
import "./Sectors.css";

const blocks: Block[] = [
  { t: "intro", eyebrow: "Sectors", h: "Azerbaijan's economy, sector by sector",
    lead: "Sector profiles bring together everything a company needs to assess an industry: context, opportunities, companies, events and the relevant industry committee.",
    p: ["Each sector page combines an overview, the sector's importance for Azerbaijan, market statistics with sources, key companies, investment and trade opportunities, resources, events and reports.", "Select a sector below to see a summary."],
    facts: [["Sector profiles", "14"], ["Committees", "12 proposed"], ["Statistics", "Sourced and dated"]] },

  { t: "explorer", tone: "grey", eyebrow: "Profiles", h: "Sector profiles",
    items: [
      { label: "Energy", img: "wind", title: "Energy", text: "Oil and gas have long been the backbone of Azerbaijan's economy, supported by international partnerships and export pipelines.", points: ["Upstream services and supply chain", "Midstream and export infrastructure", "Energy services", "Local content opportunities"] },
      { label: "Renewable Energy", img: "wind", title: "Renewable Energy", text: "Solar and wind generation are expanding, with international developers active and offshore wind potential in the Caspian.", points: ["Utility-scale solar and wind", "Green energy zones", "Energy efficiency", "Grid and storage"] },
      { label: "Agriculture", img: "agriculture", title: "Agriculture", text: "Diverse climate zones support fruit, nuts, vegetables, tea, grain and livestock.", points: ["Hazelnuts and fruit", "Greenhouses", "Agri-technology", "Irrigation"] },
      { label: "Food & Beverage", img: "agriculture", title: "Food & Beverage", text: "Processing of fruit, juices, dairy, wine, tea and confectionery for local and export markets.", points: ["Juice and fruit processing", "Wine and beverages", "Packaging", "Export to regional markets"] },
      { label: "Tourism", img: "waterfront", title: "Tourism", text: "Business tourism in Baku and leisure tourism in the mountains, coast and historic towns.", points: ["Hotels and resorts", "MICE and events", "Mountain tourism", "Cultural tourism"] },
      { label: "Logistics", img: "containers", title: "Logistics", text: "Ports, rail, corridors and logistics centres underpin Azerbaijan's transit role.", points: ["Freight forwarding", "Warehousing", "Port services", "Multimodal transport"] },
      { label: "Technology", img: "office", title: "Technology", text: "ICT services, digital government, fintech and a growing startup community.", points: ["Software and IT services", "Fintech", "Cybersecurity", "Digital transformation"] },
      { label: "Manufacturing", img: "factory", title: "Manufacturing", text: "Industrial parks support chemicals, construction materials, textiles, pharmaceuticals and more.", points: ["Chemicals", "Construction materials", "Textiles", "Pharmaceuticals"] },
      { label: "Construction & Real Estate", img: "industry", title: "Construction & Real Estate", text: "Infrastructure programmes and urban development create demand for construction services and materials.", points: ["Infrastructure", "Commercial property", "Building materials", "Engineering"] },
      { label: "Healthcare", img: "office", title: "Healthcare", text: "Private clinics, diagnostics, medical equipment and pharmaceutical distribution.", points: ["Clinics and diagnostics", "Medical devices", "Pharma distribution", "Health IT"] },
      { label: "Education", img: "conference", title: "Education", text: "Private education, vocational training and international academic partnerships.", points: ["Private schools", "Vocational training", "University partnerships", "EdTech"] },
      { label: "Finance & Banking", img: "boulevard", title: "Finance & Banking", text: "Banking, insurance, leasing and capital market services.", points: ["Banking services", "Insurance", "Leasing", "Payments"] },
      { label: "Retail & FMCG", img: "boulevard", title: "Retail & FMCG", text: "Consumer goods distribution and modern retail in Baku and regional cities.", points: ["Distribution", "Modern retail", "E-commerce", "Private label"] },
      { label: "Telecommunications", img: "office", title: "Telecommunications", text: "Mobile, broadband and digital infrastructure, including regional connectivity projects.", points: ["Mobile and broadband", "Data infrastructure", "Digital connectivity", "Enterprise services"] },
    ] },

  { t: "marquee", items: s("Energy|Renewables|Agriculture|Food & Beverage|Tourism|Logistics|Technology|Manufacturing|Construction|Healthcare|Education|Finance|Retail|Telecommunications") },

  { t: "cards", eyebrow: "Sector pages", h: "What every sector page includes", cols: 4,
    items: [
      { icon: "doc", title: "Overview & importance", text: "Sector overview and its importance for Azerbaijan." },
      { icon: "chart", title: "Market statistics", text: "Key figures with source, period and update date." },
      { icon: "building", title: "Key companies", text: "Leading and member companies in the sector." },
      { icon: "spark", title: "Opportunities", text: "Investment and trade opportunities." },
      { icon: "book", title: "Resources & reports", text: "Government and industry resources and related reports." },
      { icon: "calendar", title: "Events", text: "Relevant upcoming events." },
      { icon: "users", title: "Industry committee", text: "The committee working on the sector." },
      { icon: "mail", title: "Sector contact", text: "A sector representative at AZ Chamber." },
    ] },

  { t: "accordion", tone: "ivory", eyebrow: "FAQ", h: "Sector questions",
    items: [
      ["Where do sector statistics come from?", "From official sources such as the State Statistical Committee and relevant ministries, always with source and date."],
      ["Can my company be listed as a key company?", "Member companies can appear in sector pages; listing criteria will be published."],
      ["Can I join a sector committee?", "Yes, members can join committees according to their membership category."],
    ] },
];

export default function Sectors() {
  return <PageLayout className="page--sectors" nav="Sectors" title="Sectors" eyebrow="Economy" img="wind"
    intro="Profiles of Azerbaijan's key economic sectors, with opportunities, companies and committees." blocks={blocks} />;
}
