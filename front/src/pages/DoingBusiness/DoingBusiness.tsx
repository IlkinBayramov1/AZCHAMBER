import PageLayout from "../../layouts/PageLayout/PageLayout";
import { s } from "../../utils";
import type { Block } from "../../types";
import "./DoingBusiness.css";

const blocks: Block[] = [
  { t: "intro", eyebrow: "Country guide", h: "Everything you need to start doing business in Azerbaijan",
    lead: "This guide gives foreign and local companies a structured overview of the country, its economy and the main steps of doing business.",
    p: [
      "Information here is general and for orientation only — it is not legal, tax or financial advice. Rules change, so every topic shows its source and should be confirmed with official bodies or licensed professionals before you act.",
      "Our team can refer you to vetted legal, tax and accounting partners for your specific situation.",
    ],
    facts: [["Official name", "Republic of Azerbaijan"], ["Capital", "Baku"], ["Language", "Azerbaijani"], ["Currency", "Azerbaijani manat (AZN)"], ["Time zone", "UTC+4"]] },

  { t: "table", tone: "grey", eyebrow: "Overview", h: "Country overview",
    head: s("Item|Detail"),
    rows: [
      s("Official name|Republic of Azerbaijan"), s("Capital|Baku"), s("Official language|Azerbaijani"),
      s("Other business languages|Russian and English are widely used in business"), s("Currency|Azerbaijani manat (AZN)"),
      s("Time zone|UTC+4"), s("Location|South Caucasus, western shore of the Caspian Sea"),
      s("Neighbours|Russia, Georgia, Armenia, Iran and Türkiye (via Nakhchivan)"),
      s("Government|Presidential republic"), s("International memberships|United Nations, OSCE, Council of Europe, OIC, Organization of Turkic States and others"),
    ],
    note: "Statistical indicators (population, GDP, trade) will be published with source and date from the State Statistical Committee." },

  { t: "cards", eyebrow: "Economy", h: "Economy of Azerbaijan", d: "Key themes. Figures are published with source and period from official statistics.", cols: 3,
    items: [
      { icon: "bolt", title: "Energy sector", text: "Oil and gas remain central to exports and public revenue, with long-standing international partnerships." },
      { icon: "leaf", title: "Non-oil economy", text: "Agriculture, tourism, ICT, manufacturing and logistics are priority areas for diversification." },
      { icon: "ship", title: "Foreign trade", text: "Main exports include crude oil, natural gas, petroleum products, fruit and vegetables and chemicals." },
      { icon: "factory", title: "Industry", text: "Industrial parks and the Alat Free Economic Zone support manufacturing and processing." },
      { icon: "map", title: "Regional development", text: "Investment in regional infrastructure, including the reconstruction of Karabakh and East Zangezur." },
      { icon: "chart", title: "Indicators", text: "GDP, growth, inflation and unemployment — published with source, period and last update." },
    ] },

  { t: "tabs", tone: "ivory", eyebrow: "Practical guide", h: "Doing business step by step",
    items: [
      { label: "Starting a business", title: "Starting a business", text: "Foreign investors can generally establish companies on the same basis as local investors. Common forms are the limited liability company (MMC), joint-stock company (ASC), branch and representative office. Commercial entities are registered with the State Tax Service under the Ministry of Economy, with electronic registration available.", points: ["Choose the legal form", "Prepare charter and founder documents", "Register with the State Tax Service", "Open a bank account", "Register as an employer", "Obtain sector licences where required"] },
      { label: "Taxation", title: "Taxation", text: "Main taxes include profit tax for companies, VAT, personal income tax, property and land tax and social insurance contributions. Incentive regimes exist for industrial parks, the Alat Free Economic Zone and certain activities. Rates change — always confirm current rates in the Tax Code.", points: ["Corporate profit tax", "Value added tax (VAT)", "Personal income tax", "Social insurance contributions", "Tax reporting via e-taxes.gov.az", "Incentives and special regimes"] },
      { label: "Banking & finance", title: "Banking and finance", text: "The banking system is supervised by the Central Bank of the Republic of Azerbaijan. Companies open business accounts with local banks, and international payments are widely available.", points: ["Business accounts", "Payment systems", "Trade finance", "Business loans", "Investment financing", "Financial institutions directory"] },
      { label: "Employment", title: "Employment and workforce", text: "Employment relations are governed by the Labour Code. Written employment contracts are required and must be registered in the electronic system. Foreign employees generally need work permits.", points: ["Written employment contracts", "Electronic contract registration", "Work permits for foreigners", "Salary and social contributions", "Recruitment agencies", "Professional training"] },
      { label: "Customs", title: "Customs and regulations", text: "Customs matters are administered by the State Customs Committee. Importers and exporters need to understand declarations, duties, VAT on import, certification and permitted procedures.", points: ["Import and export procedures", "Customs duties and VAT on import", "Certificates and standards", "Electronic declarations", "Licensed customs brokers", "Relevant authorities"] },
      { label: "Infrastructure", title: "Infrastructure and logistics", text: "Azerbaijan has international airports, the Port of Baku at Alat, a national rail network linked to Georgia, Russia and Iran, and highways along the main corridors.", points: ["Heydar Aliyev International Airport (Baku)", "Regional airports including Ganja and Fuzuli", "Port of Baku at Alat", "Baku–Tbilisi–Kars railway", "Industrial parks and logistics hubs", "International transport corridors"] },
    ] },

  { t: "explorer", eyebrow: "Regions", h: "Regions of Azerbaijan", d: "Azerbaijan is divided into economic regions, each with its own strengths. Select a region.",
    items: [
      { label: "Baku", title: "Baku", text: "The capital and main business, financial and administrative centre, home to most company headquarters and international organisations.", points: ["Finance and professional services", "ICT and startups", "Tourism and events", "Headquarters of major companies"] },
      { label: "Absheron-Khizi", title: "Absheron-Khizi", text: "Surrounding Baku and including Sumgait, the country's industrial hub.", points: ["Sumgait Chemical Industrial Park", "Manufacturing", "Construction materials", "Coastal tourism"] },
      { label: "Ganja-Dashkasan", title: "Ganja-Dashkasan", text: "Centred on Ganja, Azerbaijan's second-largest city, with industry, mining and agriculture.", points: ["Industry and processing", "Mining", "Agriculture", "Education"] },
      { label: "Karabakh", title: "Karabakh", text: "A region undergoing large-scale reconstruction, with new infrastructure, smart villages and industrial parks.", points: ["Reconstruction and construction", "Aghdam Industrial Park", "Agriculture", "Tourism potential"] },
      { label: "East Zangezur", title: "East Zangezur", text: "Reconstruction region with a focus on renewable energy and new economic zones.", points: ["Green energy zone", "Araz Valley Economic Zone", "Infrastructure", "Agriculture"] },
      { label: "Shaki-Zagatala", title: "Shaki-Zagatala", text: "Mountain region known for hazelnuts, historic Shaki and tourism.", points: ["Hazelnuts and orchards", "Tourism and heritage", "Silk heritage", "Food processing"] },
      { label: "Lankaran-Astara", title: "Lankaran-Astara", text: "Subtropical south with tea, citrus and vegetable production, near the Iranian border.", points: ["Tea and citrus", "Vegetables and greenhouses", "Food processing", "North–South corridor"] },
      { label: "Guba-Khachmaz", title: "Guba-Khachmaz", text: "Northern region known for apples, orchards and mountain and coastal tourism.", points: ["Fruit growing", "Juice and processing", "Tourism", "Northern trade route"] },
      { label: "Mountainous Shirvan", title: "Mountainous Shirvan", text: "Centred on Shamakhi, known for viticulture and wine.", points: ["Viticulture and wine", "Agriculture", "Tourism", "Astrophysical observatory heritage"] },
      { label: "Central Aran", title: "Central Aran", text: "Agricultural heartland around Mingachevir with light industry.", points: ["Mingachevir Industrial Park", "Cotton and grain", "Energy (hydro)", "Textiles"] },
      { label: "Mil-Mughan", title: "Mil-Mughan", text: "Lowland agricultural region with grain and cotton.", points: ["Grain", "Cotton", "Livestock", "Agro-processing"] },
      { label: "Shirvan-Salyan", title: "Shirvan-Salyan", text: "Lowland region with agriculture and oil-related activity.", points: ["Agriculture", "Oil-related activity", "Logistics", "Processing"] },
      { label: "Gazakh-Tovuz", title: "Gazakh-Tovuz", text: "Western region on the route to Georgia, with agriculture and transit.", points: ["Agriculture", "Transit to Georgia", "Food processing", "Tourism"] },
      { label: "Nakhchivan", title: "Nakhchivan Autonomous Republic", text: "Exclave bordering Türkiye and Iran, with its own economic profile.", points: ["Trade with Türkiye and Iran", "Mining", "Agriculture", "Tourism"] },
    ] },

  { t: "process", tone: "grey", eyebrow: "Company setup", h: "Typical company registration path", d: "General orientation for a limited liability company. Work with a licensed legal adviser for your specific case.",
    items: [
      { title: "Choose structure", text: "Decide between an LLC, joint-stock company, branch or representative office based on your activity and liability." },
      { title: "Prepare documents", text: "Prepare the charter, founders' decision and identification documents, legalised and translated where needed." },
      { title: "Register", text: "Submit registration to the State Tax Service, which handles registration of commercial entities, including electronically." },
      { title: "Bank account", text: "Open a corporate bank account with a local bank." },
      { title: "Tax & social registration", text: "Complete tax and social insurance registration and set up reporting." },
      { title: "Licences & staff", text: "Obtain sector licences where required and register employment contracts and work permits." },
    ] },

  { t: "table", eyebrow: "Official sources", h: "Legal and regulatory resources", head: s("Institution|Topic|Website"),
    rows: [
      s("Ministry of Economy|Economic policy, business environment|economy.gov.az"), s("State Tax Service|Registration and taxation|taxes.gov.az"),
      s("State Customs Committee|Customs procedures|customs.gov.az"), s("Central Bank of Azerbaijan|Banking and currency|cbar.az"),
      s("State Statistical Committee|Official statistics|stat.gov.az"), s("AZPROMO|Export and investment promotion|azpromo.az"),
      s("Alat Free Economic Zone|Free economic zone|alat.az"),
    ],
    note: "Verify website addresses and current rules directly with each institution." },

  { t: "accordion", tone: "ivory", eyebrow: "FAQ", h: "Common questions from foreign companies",
    items: [
      ["Can a foreigner own 100% of a company?", "In most sectors, yes. Some regulated activities have specific rules — check with a legal adviser."],
      ["How long does registration take?", "Registration of commercial entities is relatively fast, especially electronically. Total setup time depends on documents, banking and licences."],
      ["Do I need a local director?", "Requirements depend on structure and activity. A legal adviser can confirm for your case."],
      ["Which language are documents filed in?", "Official filings are in Azerbaijani; foreign documents usually require legalisation or apostille and certified translation."],
      ["Can AZ Chamber register my company?", "No. We refer you to licensed partners who perform registration."],
    ] },
];

export default function DoingBusiness() {
  return <PageLayout className="page--doing-business" nav="Doing Business" title="Doing Business in Azerbaijan" eyebrow="Country guide" img="boulevard"
    intro="A practical guide to the country, its economy, regions and business framework. General information only — not legal or tax advice." blocks={blocks} />;
}
