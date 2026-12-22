"use client";

import PageLayout from "../../layouts/PageLayout/PageLayout";
import { s } from "../../utils";
import type { Block } from "../../types";
import "./Invest.css";

const blocks: Block[] = [
  { t: "intro", h: "Investing in Azerbaijan from Hungary and the EU",
    lead: "AZCHAM helps Hungarian and other EU investors understand Azerbaijan, find credible projects and meet local partners. We give sourced, dated information and make no promises about returns.",
    p: [
      "Azerbaijan has an established energy and transport infrastructure and is working to grow sectors outside oil and gas, such as agriculture, tourism, manufacturing, ICT and renewable energy. Hungary already has ties there: MOL Group holds stakes in the Azeri–Chirag–Gunashli field and the Baku–Tbilisi–Ceyhan pipeline, and the two countries signed a strategic partnership declaration in 2014.",
      "We do not run investment programmes. From our Budapest office we explain how things work, introduce you to project owners and partners, and refer you to independent lawyers, tax advisers and accountants for due diligence. For official information we point you to AZPROMO in Azerbaijan, and to HIPA if you are an Azerbaijani investor looking at Hungary.",
    ] },

  { t: "cards", tone: "grey", h: "Why investors look at Azerbaijan", cols: 3,
    items: [
      { icon: "map", title: "Location", text: "On the Caspian Sea, bordering Russia, Georgia, Iran, Armenia and Türkiye." },
      { icon: "truck", title: "Transport corridors", text: "On the Middle Corridor between China and Europe and the North–South Transport Corridor." },
      { icon: "ship", title: "Regional markets", text: "A base for reaching the Caucasus, Central Asia and Türkiye." },
      { icon: "bolt", title: "Energy", text: "A long-established oil and gas sector, new solar and wind projects, and a planned Black Sea electricity cable towards Hungary." },
      { icon: "chart", title: "Growth outside oil", text: "The government wants more private investment in non-oil sectors." },
      { icon: "building", title: "Infrastructure", text: "Ports, railways, highways, airports and industrial parks in several regions." },
    ] },

  { t: "explorer", h: "Sectors for Hungarian investors", d: "Select a sector for a short overview. The Sectors page has longer profiles.",
    items: [
      { label: "Energy", title: "Energy: oil, gas and renewables", text: "Alongside oil and gas, Azerbaijan is building solar and wind capacity. The green energy corridor agreement signed in 2022 by Azerbaijan, Georgia, Romania and Hungary is relevant for Hungarian energy companies.", points: ["Oil and gas services and supply", "Solar and wind generation", "Energy efficiency", "Grid and cable engineering"] },
      { label: "Agriculture", title: "Agriculture and food processing", text: "Azerbaijan grows fruit, hazelnuts, vegetables, grain and tea and raises livestock. Hungarian know-how in processing, storage and irrigation is in demand.", points: ["Food processing", "Cold storage and logistics", "Greenhouses", "Irrigation and water management"] },
      { label: "Tourism", title: "Tourism and hospitality", text: "Baku, the Caspian coast and mountain towns such as Shaki, Gabala and Guba draw business and leisure travellers. Direct Budapest–Baku flights help travel in both directions.", points: ["Hotels and resorts", "Mountain and nature tourism", "Business and event tourism", "Spa and wellness"] },
      { label: "Logistics", title: "Transport and logistics", text: "More freight on the Middle Corridor means more demand for warehouses, forwarding and rail and port services.", points: ["Logistics centres", "Warehousing", "Freight forwarding", "Rail and port services"] },
      { label: "Manufacturing", title: "Manufacturing and machinery", text: "Industrial parks offer infrastructure and incentive regimes for manufacturers. Hungarian machinery and equipment makers can supply them or set up locally.", points: ["Machinery and equipment", "Construction materials", "Light industry", "Food and beverage production"] },
      { label: "ICT", title: "ICT and digital services", text: "Companies and public bodies are buying more software, e-government systems, fintech and IT services.", points: ["Software and IT services", "Fintech", "Data centres", "Digitalisation projects"] },
      { label: "Water", title: "Water management", text: "Irrigation, drinking water and wastewater treatment are long-term needs. Hungarian firms have experience in this field.", points: ["Irrigation systems", "Water treatment", "Wastewater", "Engineering and consulting"] },
      { label: "Healthcare", title: "Pharmaceuticals and healthcare", text: "Private clinics, diagnostics and medicine supply are growing. Hungary has a long-standing pharmaceutical industry.", points: ["Pharmaceutical supply", "Clinics and diagnostics", "Medical equipment", "Health services"] },
      { label: "Education", title: "Education and training", text: "Azerbaijani students already study in Hungary, including on Stipendium Hungaricum scholarships. Universities and training providers can build on this.", points: ["University partnerships", "Vocational training", "Language training", "Corporate training"] },
      { label: "Construction", title: "Construction and engineering", text: "Infrastructure programmes, including reconstruction in Karabakh and East Zangezur, need construction services, materials and engineering.", points: ["Construction services", "Building materials", "Infrastructure projects", "Engineering and design"] },
    ] },

  { t: "feature", img: "hero2", h: "How we handle investment inquiries",
    quote: "We do not promise returns. We help investors ask good questions and meet the people who can answer them.",
    text: "We only pass on return figures that appear in a project's own documents, and we say where they come from. Every investor should do independent legal, tax and financial due diligence with qualified advisers in the country concerned.",
    points: ["Project information with its source", "No promised returns", "Independent due diligence", "Clear conflict of interest rules"] },

  { t: "table", tone: "grey", h: "Industrial parks and economic zones in Azerbaijan", d: "Residents may get tax and customs incentives. The sector focus shown here is indicative: check current conditions with the zone operator or AZPROMO.",
    head: s("Zone|Location|Sector focus"),
    rows: [
      s("Alat Free Economic Zone|Alat, south of Baku|Trade, logistics, manufacturing, services"),
      s("Sumgait Chemical Industrial Park|Sumgait|Chemicals and petrochemicals"),
      s("Balakhani Industrial Park|Baku|Waste processing and recycling"),
      s("Mingachevir Industrial Park|Mingachevir|Light industry and textiles"),
      s("Pirallahi Industrial Park|Pirallahi, Baku|Pharmaceuticals and high technology"),
      s("Aghdam Industrial Park|Aghdam, Karabakh|Multi-sector manufacturing"),
      s("Araz Valley Economic Zone|Jabrayil, East Zangezur|Multi-sector manufacturing"),
    ] },

  { t: "columns", h: "How we work with an investor", d: "Eight steps, from your first message to staying in touch after you decide.", link: ["Contact us about an investment", "/contact?inquiry-type=Investment", "contact-form"],
    items: [
      { title: "First contact", text: "Tell us which country you are looking at, your sectors, budget range and timing." },
      { title: "Understanding your aims", text: "We talk through your goals, the risks you accept and the kind of project you want." },
      { title: "Sector information", text: "We send market information and point you to relevant projects and official sources." },
      { title: "Introductions", text: "We introduce you to possible partners and project owners, and tell you which public bodies to contact." },
      { title: "Meetings", text: "We arrange meetings in Budapest, in Baku or online, with an interpreter if you need one." },
      { title: "Site visits", text: "We help plan visits to sites, industrial parks and factories, often as part of a trade mission." },
      { title: "Advisers", text: "We refer you to independent lawyers, tax advisers, accountants and technical experts." },
      { title: "Staying in touch", text: "We keep in contact while you decide and after you invest." },
    ] },


  { t: "accordion", tone: "grey", h: "Investor questions", faqPage: "invest",
    items: [
      ["Does AZCHAM invest itself?", "No. AZCHAM gives information and makes introductions. It does not invest or manage funds."],
      ["Are projects checked?", "We look at projects before we pass them on, but this is not due diligence. Investors should still have their own advisers check every project."],
      ["Do you charge investors?", "Fees for members and non-members are to be announced. Ask us about your case."],
      ["Can foreign investors own companies in Azerbaijan?", "Generally yes, but some sectors have their own rules. Confirm your case with a qualified lawyer in Azerbaijan."],
      ["I am an Azerbaijani investor. Can you help me in Hungary?", "Yes. We give general information about Hungary, introduce you to Hungarian companies and advisers, and refer you to HIPA for official investment information. A company in Hungary can sell across the EU single market."],
      ["What does a project profile contain?", "A project profile gives the project name, sector and location, a description, the estimated investment and model, its stage (concept, feasibility, permitting, construction or operation), a contact person and supporting documents."],
    ] },
];

export default function Invest() {
  return <PageLayout className="page--invest" nav="Investment" title="Investment" eyebrow="Investment" img="hero2"
    intro="Information and introductions for Hungarian and EU investors considering Azerbaijan, and for Azerbaijani investors looking at Hungary." blocks={blocks} />;
}
