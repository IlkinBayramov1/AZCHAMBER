"use client";

import PageLayout from "../../layouts/PageLayout/PageLayout";
import type { Block } from "../../types";
import "./Sectors.css";

const blocks: Block[] = [
  { t: "intro", h: "Sectors where Hungary and Azerbaijan do business",
    lead: "Sector profiles describe the industries where Hungarian and Azerbaijani companies already work together or could do so, and what AZCHAM can do for companies in each.",
    p: ["Each sector page will cover the sector in both countries, the main opportunities for companies on either side, sourced market data, member companies, events and the relevant industry committee.", "Select a sector below to see a short summary."] },

  { t: "explorer", tone: "grey", h: "Sector profiles",
    items: [
      { label: "Energy & Renewables", img: "wind", title: "Energy and renewables", text: "Azerbaijan is developing solar and wind power. In 2022 Azerbaijan, Georgia, Romania and Hungary signed an agreement on a planned Black Sea submarine electricity cable to carry green power towards Europe.", points: ["Solar and wind projects", "Grid and transmission", "Energy efficiency", "Engineering and equipment supply"] },
      { label: "Oil & Gas Services", img: "industry", title: "Oil and gas services", text: "Hungary's MOL Group holds stakes in Azerbaijan's Azeri–Chirag–Gunashli field and the Baku–Tbilisi–Ceyhan pipeline. Service and supply companies from both countries work in the sector.", points: ["Oilfield services", "Equipment and spare parts", "Pipeline and midstream services", "Health, safety and environment"] },
      { label: "Agriculture", img: "agriculture", title: "Agriculture", text: "Azerbaijan grows fruit, hazelnuts, vegetables, tea and grain. Hungarian companies supply seeds, machinery and farming know-how.", points: ["Seeds and plant breeding", "Agricultural machinery", "Greenhouses", "Livestock and veterinary products"] },
      { label: "Food Processing", img: "agriculture", title: "Food processing", text: "Processing of fruit, juice, dairy, meat and wine for the home market and for export, including to the EU.", points: ["Processing equipment", "Packaging", "Food safety and EU standards", "Export to Hungary and the EU"] },
      { label: "Water Management", img: "waterfront", title: "Water management", text: "Irrigation, drinking water and wastewater treatment are areas where Hungarian engineering firms offer services and Azerbaijan is investing.", points: ["Irrigation systems", "Water and wastewater treatment", "Flood protection", "Water technology equipment"] },
      { label: "Pharmaceuticals & Healthcare", img: "office", title: "Pharmaceuticals and healthcare", text: "Hungary has an established pharmaceutical industry. Azerbaijan imports medicines, medical devices and hospital equipment.", points: ["Medicines and distribution", "Medical devices", "Clinics and diagnostics", "Registration of medicines"] },
      { label: "ICT", img: "office", title: "ICT", text: "Software, IT services and digital government projects. Companies in both countries look for development partners and resellers.", points: ["Software and IT services", "Fintech", "Cybersecurity", "Digital public services"] },
      { label: "Logistics & Transport", img: "containers", title: "Logistics and transport", text: "Goods between the two countries move along the Middle Corridor, across the Black Sea or overland via Türkiye, and by air on the direct Budapest–Baku flights.", points: ["Freight forwarding", "Rail and road transport", "Port services", "Warehousing"] },
      { label: "Construction & Engineering", img: "factory", title: "Construction and engineering", text: "Infrastructure and building projects in Azerbaijan create demand for design, engineering, building materials and construction services.", points: ["Infrastructure", "Design and engineering", "Building materials", "Project management"] },
      { label: "Education", img: "conference", title: "Education", text: "Azerbaijani students study at Hungarian universities, including on Stipendium Hungaricum scholarships. Universities in both countries cooperate on programmes and research.", points: ["University partnerships", "Student recruitment", "Vocational training", "Language courses"] },
      { label: "Tourism", img: "boulevard", title: "Tourism", text: "Direct flights between Budapest and Baku support business and leisure travel in both directions.", points: ["Business travel and events", "Tour operators", "Hotels", "Health and spa tourism"] },
      { label: "Manufacturing & Machinery", img: "factory", title: "Manufacturing and machinery", text: "Hungarian manufacturers supply machinery and components. Azerbaijan's industrial parks offer sites for production and assembly.", points: ["Industrial machinery", "Components and parts", "Contract manufacturing", "Industrial parks"] },
    ] },


  { t: "cards", h: "What every sector page includes", d: "Sector pages are being prepared. Each one will follow the same structure.", cols: 4,
    items: [
      { icon: "doc", title: "Overview", text: "The sector in Hungary and in Azerbaijan, and how the two connect." },
      { icon: "chart", title: "Market data", text: "Figures from official sources, with source, period and update date." },
      { icon: "building", title: "Member companies", text: "AZCHAM members active in the sector." },
      { icon: "spark", title: "Opportunities", text: "Trade and investment opportunities in either direction." },
      { icon: "book", title: "Resources & reports", text: "Official and industry sources in both countries, and our own briefings." },
      { icon: "calendar", title: "Events", text: "Upcoming events in Budapest, Baku and online." },
      { icon: "users", title: "Industry committee", text: "The member committee for the sector, once formed." },
      { icon: "mail", title: "Sector contact", text: "The person at AZCHAM who handles the sector." },
    ] },


  { t: "accordion", tone: "grey", h: "Sector questions", faqPage: "sectors",
    items: [
      ["Where does sector data come from?", "From official sources such as the Hungarian Central Statistical Office and the State Statistics Committee of Azerbaijan, always with source and date."],
      ["Can my company be listed on a sector page?", "Member companies can appear on sector pages. Listing criteria will be published."],
      ["Can I join a sector committee?", "Yes. Members will be able to join committees once they are formed, according to their membership category."],
    ] },
];

export default function Sectors() {
  return <PageLayout className="page--sectors" nav="Sectors" title="Sectors" eyebrow="Economy" img="wind"
    intro="Profiles of the sectors where Hungarian and Azerbaijani companies trade and invest." blocks={blocks} />;
}
