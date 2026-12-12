import PageLayout from "../../layouts/PageLayout/PageLayout";
import { s } from "../../utils";
import type { Block } from "../../types";
import "./Invest.css";

const blocks: Block[] = [
  { t: "intro", eyebrow: "Invest in Azerbaijan", h: "A considered approach to investing in Azerbaijan",
    lead: "We help investors understand Azerbaijan, identify credible opportunities and meet the right local partners — with information that is sourced, dated and free of unsupported promises.",
    p: [
      "Azerbaijan combines a strategic location, established energy and logistics infrastructure and a programme of economic diversification into non-oil sectors such as agriculture, tourism, manufacturing, ICT and renewable energy.",
      "Our role is to facilitate: we help you navigate the landscape, introduce you to project owners, partners and public institutions, and refer you to independent professional advisers for legal, tax and financial due diligence.",
    ],
    facts: [["Location", "South Caucasus, Caspian Sea"], ["Capital", "Baku"], ["Free economic zone", "Alat FEZ"], ["Our role", "Facilitation & introductions"]] },

  { t: "cards", tone: "grey", eyebrow: "Why Azerbaijan", h: "Reasons investors look at Azerbaijan", cols: 3,
    items: [
      { icon: "map", title: "Strategic location", text: "Between Europe and Asia, bordering Russia, Georgia, Iran, Armenia and Türkiye, on the Caspian Sea." },
      { icon: "truck", title: "Regional connectivity", text: "A crossroads of the Middle Corridor and the North–South Transport Corridor." },
      { icon: "ship", title: "Trade routes", text: "Access to Central Asian, Caucasus, Turkish and European markets." },
      { icon: "bolt", title: "Energy resources", text: "Established oil and gas sector and expanding solar and wind energy." },
      { icon: "chart", title: "Diversifying economy", text: "Government focus on growing non-oil sectors and private investment." },
      { icon: "building", title: "Infrastructure", text: "Ports, rail, highways, airports and industrial parks across the country." },
    ] },

  { t: "explorer", eyebrow: "Sectors", h: "Investment sectors", d: "Select a sector for an overview. Detailed sector profiles are available on the Sectors page.",
    items: [
      { label: "Energy", img: "wind", title: "Energy — oil, gas and renewables", text: "Azerbaijan's traditional energy sector is complemented by a growing pipeline of solar and wind projects, including offshore wind potential in the Caspian.", points: ["Upstream services and supply chain", "Solar and wind generation", "Energy efficiency", "Green energy zones in Karabakh and East Zangezur"] },
      { label: "Agriculture", img: "agriculture", title: "Agriculture and food production", text: "Diverse climate zones support fruit, hazelnuts, pomegranates, tea, vegetables, grain and livestock, with opportunities in processing and storage.", points: ["Food processing", "Cold storage and logistics", "Greenhouses", "Agricultural technology"] },
      { label: "Tourism", img: "waterfront", title: "Tourism and hospitality", text: "Baku, the Caspian coast, the Greater Caucasus mountains and regions such as Shaki, Gabala and Guba attract business and leisure travellers.", points: ["Hotels and resorts", "Mountain and nature tourism", "Event and business tourism", "Regional destinations"] },
      { label: "Logistics", img: "containers", title: "Transport and logistics", text: "Corridor growth creates demand for logistics centres, warehousing, freight services and related infrastructure.", points: ["Logistics centres", "Warehousing", "Freight forwarding", "Port-related services"] },
      { label: "Manufacturing", img: "factory", title: "Industry and manufacturing", text: "Industrial parks offer infrastructure and incentive regimes for chemicals, construction materials, light industry and more.", points: ["Chemicals and petrochemicals", "Construction materials", "Textiles and light industry", "Food and beverage manufacturing"] },
      { label: "ICT", img: "office", title: "Technology and digital economy", text: "Growing demand for digital services, e-government solutions, fintech and IT outsourcing.", points: ["Software and IT services", "Fintech", "Data centres", "Digital transformation services"] },
      { label: "Real Estate", img: "boulevard", title: "Commercial real estate", text: "Office, retail, logistics and hospitality property in Baku and regional centres.", points: ["Office space", "Logistics property", "Retail", "Mixed-use developments"] },
      { label: "Healthcare", img: "office", title: "Healthcare", text: "Private medical services, diagnostics and healthcare infrastructure.", points: ["Clinics and diagnostics", "Medical equipment", "Pharmaceutical distribution", "Health services"] },
      { label: "Education", img: "conference", title: "Education and training", text: "Private education, vocational training and international partnerships.", points: ["Private schools", "Vocational training", "University partnerships", "Corporate training"] },
      { label: "Construction", img: "industry", title: "Construction and infrastructure", text: "Infrastructure programmes, including reconstruction in Karabakh and East Zangezur, create demand for construction services and materials.", points: ["Construction services", "Building materials", "Infrastructure projects", "Engineering services"] },
    ] },

  { t: "feature", img: "hero2", eyebrow: "Our principle", h: "Responsible investment facilitation",
    quote: "We never promise returns. We help investors ask the right questions and meet the right people.",
    text: "Expected returns are shown only where they are substantiated by project documents. We encourage every investor to carry out independent legal, tax and financial due diligence with qualified advisers.",
    points: ["Verified project information only", "No guaranteed or unsupported returns", "Independent due diligence encouraged", "Transparent conflict of interest rules"] },

  { t: "table", eyebrow: "Industrial zones", h: "Industrial parks and economic zones", d: "Special regimes may offer tax and customs incentives for residents. Always confirm current conditions with the zone operator.",
    head: s("Zone|Location|Focus|Source"),
    rows: [
      s("Alat Free Economic Zone|Alat, south of Baku|Trade, logistics, manufacturing, services|Zone authority"),
      s("Sumgait Chemical Industrial Park|Sumgait|Chemicals and petrochemicals|Park operator"),
      s("Balakhani Industrial Park|Baku|Waste processing and recycling|Park operator"),
      s("Mingachevir Industrial Park|Mingachevir|Light industry and textiles|Park operator"),
      s("Pirallahi Industrial Park|Pirallahi, Baku|Pharmaceuticals and high technology|Park operator"),
      s("Aghdam Industrial Park|Aghdam, Karabakh|Multi-sector manufacturing|Park operator"),
      s("Araz Valley Economic Zone|Jabrayil, East Zangezur|Multi-sector manufacturing|Park operator"),
    ],
    note: "Sector focus is indicative. Confirm current conditions with the official operator before making decisions." },

  { t: "cards", tone: "grey", eyebrow: "Project profiles", h: "What every investment project profile contains", cols: 4,
    items: [
      { icon: "doc", title: "Project basics", text: "Name, sector, location and a clear description." },
      { icon: "chart", title: "Investment need", text: "Estimated investment requirement and investment model." },
      { icon: "calendar", title: "Stage", text: "Concept, feasibility, permitting, construction or operation." },
      { icon: "users", title: "Contact & documents", text: "Responsible contact person and supporting documents." },
    ] },

  { t: "process", eyebrow: "Process", h: "Investment process", d: "A step-by-step path for investors working with AZ Chamber.",
    items: [
      { title: "Initial inquiry", text: "Tell us about your investment interests, sectors, budget range and timeline." },
      { title: "Needs assessment", text: "We clarify your objectives, risk profile and the type of opportunity you are looking for." },
      { title: "Sector identification", text: "We provide sector information and identify relevant opportunities and project owners." },
      { title: "Local partner introduction", text: "We introduce you to potential local partners, project owners and relevant institutions." },
      { title: "Meetings", text: "We organise meetings and consultations in Baku or online." },
      { title: "Site visits", text: "We coordinate visits to sites, industrial parks and facilities." },
      { title: "Professional referrals", text: "We refer you to independent legal, tax, financial and technical advisers." },
      { title: "Follow-up support", text: "We stay in contact during your decision process and after investment." },
    ] },

  { t: "accordion", tone: "ivory", eyebrow: "FAQ", h: "Investor questions",
    items: [
      ["Does AZ Chamber invest itself?", "No. AZ Chamber facilitates investment by providing information and introductions; it does not invest or manage funds."],
      ["Are projects verified?", "Projects are reviewed before publication. Investors should still carry out independent due diligence."],
      ["Do you charge investors?", "Initial inquiries are free. Extended facilitation programmes may be quoted individually."],
      ["Can foreign investors own companies in Azerbaijan?", "Generally yes, subject to sector-specific rules. Confirm your case with a qualified legal adviser."],
    ] },

  { t: "form", eyebrow: "Contact us", h: "Request investment assistance",
    fields: s("Investor / company name|Country|Investment sector|Budget range|Project type|Preferred location|Email|Phone|Investment objective|Additional information"),
    options: { "Investment sector": s("Energy|Agriculture|Tourism|Logistics|Manufacturing|ICT|Real Estate|Healthcare|Education|Construction|Other"), "Budget range": s("Under USD 1 million|USD 1–5 million|USD 5–20 million|Over USD 20 million|Prefer not to say"), "Project type": s("Greenfield|Acquisition|Joint venture|Expansion|Portfolio") },
    cta: "Send request",
    aside: { title: "Our commitment", points: ["Confidential handling of your inquiry", "Response from a dedicated contact", "Sourced, dated information", "No unsupported promises"] } },
];

export default function Invest() {
  return <PageLayout className="page--invest" nav="Invest in Azerbaijan" title="Invest in Azerbaijan" eyebrow="Investment" img="hero2"
    intro="Guidance, introductions and verified opportunities for investors considering Azerbaijan." blocks={blocks} />;
}
