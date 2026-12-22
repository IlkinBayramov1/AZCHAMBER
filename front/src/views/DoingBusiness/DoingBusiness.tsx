"use client";

import PageLayout from "../../layouts/PageLayout/PageLayout";
import type { Block } from "../../types";
import "./DoingBusiness.css";

const blocks: Block[] = [
  { t: "intro", h: "Starting to do business in Azerbaijan",
    lead: "This guide is for Hungarian and other EU companies that want to work in Azerbaijan. It gives an overview of the country, its economy and the main steps of setting up there, with some notes for Azerbaijani companies coming to Hungary.",
    p: [
      "The information is general and for orientation only. It is not legal, tax or financial advice. Rules change, so check each topic with the official body named or with a licensed professional before you act.",
      "AZCHAM can refer you to lawyers, tax advisers, accountants and interpreters in Azerbaijan and in Hungary for your specific situation.",
    ] },

  { t: "profile", tone: "grey", h: "Azerbaijan at a glance", img: "hero3", caption: "Baku, the capital and centre of business, finance and government",
    lead: "Azerbaijan lies on the western shore of the Caspian Sea, where Eastern Europe meets Western Asia. For a Hungarian company, its location matters as much as its own market.",
    p: [
      "The country sits on the route from Europe and Türkiye across the Caspian to Central Asia, and on the route from Russia to Iran. A company based there can serve the local market and reach the wider region.",
      "Most company headquarters, banks and public institutions are in Baku. Regional centres such as Ganja, Sumgait and Lankaran, and the reconstruction of Karabakh and East Zangezur, offer work outside the capital. There are direct flights between Budapest and Baku.",
    ],
    figures: [
      { value: "UTC+4", label: "Time zone", text: "No daylight saving. Three hours ahead of Budapest in winter and two hours ahead in summer." },
      { value: "AZN", label: "Currency", text: "The Azerbaijani manat, issued by the Central Bank of the Republic of Azerbaijan." },
      { value: "5", label: "Neighbouring countries", text: "Russia, Georgia, Armenia, Iran and Türkiye (via Nakhchivan)." },
      { value: "3", label: "Languages of business", text: "Azerbaijani is the official language. Russian and English are widely used in business." },
    ],
    facts: [
      { icon: "building", title: "How the state is organised", text: "A presidential republic. Central bodies handle registration, tax and customs, and many procedures can be done online." },
      { icon: "globe", title: "International ties", text: "Member of the United Nations, OSCE, Council of Europe and the Organization of Turkic States, where Hungary is an observer. Hungary and Azerbaijan signed a strategic partnership declaration in 2014." },
      { icon: "chart", title: "Statistics", text: "Population, GDP and trade figures will be added here with their source and date from the State Statistical Committee." },
    ] },

  { t: "cards", h: "Economy of Azerbaijan", d: "Main themes. Statistics will be added with their source and period from official data.", cols: 2,
    items: [
      { icon: "bolt", title: "Energy sector", text: "Oil and gas earn most export and state revenue. Foreign companies have worked in the sector for decades, Hungary's MOL Group among them, and solar and wind capacity is growing." },
      { icon: "leaf", title: "Non-oil economy", text: "The government wants to grow agriculture, tourism, ICT, manufacturing and logistics, with industrial parks and the Alat Free Economic Zone offering incentives." },
      { icon: "ship", title: "Foreign trade", text: "The main exports are crude oil, natural gas, petroleum products, fruit and vegetables and chemicals. Machinery, food and pharmaceuticals are among the goods Hungarian firms can offer." },
      { icon: "map", title: "Regional development", text: "The state is investing in regional infrastructure, including the reconstruction of Karabakh and East Zangezur." },
    ] },

  { t: "tabs", h: "Business rules by topic", d: "Select a topic for an overview of the main rules and what to prepare.",
    items: [
      { label: "Starting a business", title: "Starting a business in Azerbaijan", text: "Foreign investors can generally set up companies on the same terms as local investors. Common forms are the limited liability company (MMC), joint-stock company (ASC), branch and representative office. The State Tax Service under the Ministry of Economy registers commercial entities, and registration can be done electronically.", points: ["Choose the legal form", "Prepare the charter and founder documents", "Register with the State Tax Service", "Open a bank account", "Register as an employer", "Get sector licences where needed"] },
      { label: "Taxation", title: "Taxation", text: "The main taxes are profit tax for companies, VAT, personal income tax, property and land tax and social insurance contributions. Industrial parks, the Alat Free Economic Zone and some activities have incentive regimes. Rates change, so check current rates in the Tax Code. Ask your adviser whether a double tax treaty applies between Hungary and Azerbaijan for your case.", points: ["Corporate profit tax", "Value added tax (VAT)", "Personal income tax", "Social insurance contributions", "Tax reporting via e-taxes.gov.az", "Incentives and special regimes"] },
      { label: "Banking & finance", title: "Banking and finance", text: "The Central Bank of the Republic of Azerbaijan supervises banks. Companies open business accounts with local banks and can make international payments, including to and from Hungary.", points: ["Business accounts", "Payment systems", "Trade finance", "Business loans", "Investment financing", "Currency: AZN, with EUR and USD widely used in trade"] },
      { label: "Employment", title: "Employment and staff", text: "The Labour Code governs employment. Employment contracts must be in writing and registered in the electronic system. Foreign employees, including Hungarians, generally need work permits.", points: ["Written employment contracts", "Electronic contract registration", "Work permits for foreigners", "Salary and social contributions", "Recruitment agencies", "Interpreters and translators"] },
      { label: "Customs", title: "Customs and import rules", text: "The State Customs Committee handles customs. Hungarian exporters and their Azerbaijani buyers need to know about declarations, duties, VAT on import, certification and permitted procedures. Azerbaijan is not in the EU customs union, so goods from Hungary go through full customs clearance.", points: ["Import and export procedures", "Customs duties and VAT on import", "Certificates and standards", "Electronic declarations", "Licensed customs brokers", "Responsible authorities"] },
      { label: "Infrastructure", title: "Infrastructure and logistics", text: "Azerbaijan has international airports, the Port of Baku at Alat, a national rail network linked to Georgia, Russia and Iran, and highways along the main corridors. Goods from Hungary can travel by road or rail through Türkiye or Georgia, or across the Black Sea.", points: ["Heydar Aliyev International Airport (Baku)", "Regional airports including Ganja and Fuzuli", "Port of Baku at Alat", "Baku–Tbilisi–Kars railway", "Industrial parks and logistics centres", "Middle Corridor routes to Europe"] },
      { label: "Entering Hungary", title: "Notes for Azerbaijani companies entering Hungary", text: "Hungary is a member of the EU and the Schengen area, and its currency is the forint (HUF). A company registered in Hungary can sell across the EU single market. Common forms are the limited liability company (Kft.), the company limited by shares (Zrt.), the branch and the commercial representative office. Companies are registered electronically with the Court of Registration, and a lawyer or notary must prepare the documents. Azerbaijani staff need a Schengen visa for visits and a residence and work permit to work in Hungary.", points: ["Choose the legal form with a Hungarian lawyer", "Register with the Court of Registration", "Tax registration with the National Tax and Customs Administration (NAV)", "Open a Hungarian bank account", "Residence and work permits for non-EU staff", "Official investment information from HIPA"] },
    ] },

  { t: "explorer", tone: "grey", h: "Regions of Azerbaijan", d: "Azerbaijan is divided into economic regions, each with its own strengths. Select a region.",
    items: [
      { label: "Baku", title: "Baku", text: "The capital and main business, financial and administrative centre. Most company headquarters and international organisations are here.", points: ["Finance and professional services", "ICT and startups", "Tourism and events", "Headquarters of large companies"] },
      { label: "Absheron-Khizi", title: "Absheron-Khizi", text: "The region around Baku. It includes Sumgait, the country's main industrial city.", points: ["Sumgait Chemical Industrial Park", "Manufacturing", "Construction materials", "Coastal tourism"] },
      { label: "Ganja-Dashkasan", title: "Ganja-Dashkasan", text: "Centred on Ganja, Azerbaijan's second-largest city, with industry, mining and agriculture.", points: ["Industry and processing", "Mining", "Agriculture", "Education"] },
      { label: "Karabakh", title: "Karabakh", text: "A region under large-scale reconstruction, with new roads, villages and industrial parks.", points: ["Reconstruction and construction", "Aghdam Industrial Park", "Agriculture", "Tourism potential"] },
      { label: "East Zangezur", title: "East Zangezur", text: "A reconstruction region focused on renewable energy and new economic zones.", points: ["Green energy zone", "Araz Valley Economic Zone", "Infrastructure", "Agriculture"] },
      { label: "Shaki-Zagatala", title: "Shaki-Zagatala", text: "A mountain region known for hazelnuts, the historic town of Shaki and tourism.", points: ["Hazelnuts and orchards", "Tourism and heritage", "Silk heritage", "Food processing"] },
      { label: "Lankaran-Astara", title: "Lankaran-Astara", text: "The subtropical south, near the Iranian border, growing tea, citrus and vegetables.", points: ["Tea and citrus", "Vegetables and greenhouses", "Food processing", "North–South corridor"] },
      { label: "Guba-Khachmaz", title: "Guba-Khachmaz", text: "A northern region known for apples, orchards and mountain and coastal tourism.", points: ["Fruit growing", "Juice and processing", "Tourism", "Northern trade route"] },
      { label: "Mountainous Shirvan", title: "Mountainous Shirvan", text: "Centred on Shamakhi, known for vineyards and wine.", points: ["Viticulture and wine", "Agriculture", "Tourism", "Astrophysical observatory heritage"] },
      { label: "Central Aran", title: "Central Aran", text: "A farming region around Mingachevir with some light industry.", points: ["Mingachevir Industrial Park", "Cotton and grain", "Energy (hydro)", "Textiles"] },
      { label: "Mil-Mughan", title: "Mil-Mughan", text: "A lowland farming region growing grain and cotton.", points: ["Grain", "Cotton", "Livestock", "Agro-processing"] },
      { label: "Shirvan-Salyan", title: "Shirvan-Salyan", text: "A lowland region with farming and oil-related activity.", points: ["Agriculture", "Oil-related activity", "Logistics", "Processing"] },
      { label: "Gazakh-Tovuz", title: "Gazakh-Tovuz", text: "A western region on the route to Georgia, with farming and transit trade.", points: ["Agriculture", "Transit to Georgia", "Food processing", "Tourism"] },
      { label: "Nakhchivan", title: "Nakhchivan Autonomous Republic", text: "An exclave bordering Türkiye and Iran, with its own economic profile.", points: ["Trade with Türkiye and Iran", "Mining", "Agriculture", "Tourism"] },
    ] },

  { t: "columns", h: "Typical company registration path in Azerbaijan", d: "General orientation for a limited liability company. Work with a licensed lawyer for your case.",
    items: [
      { title: "Choose structure", text: "Choose an LLC, joint-stock company, branch or representative office, depending on your activity and liability." },
      { title: "Prepare documents", text: "Prepare the charter, founders' decision and identity documents. Hungarian documents usually need an apostille and certified translation." },
      { title: "Register", text: "Apply to the State Tax Service, which registers commercial entities. This can be done electronically." },
      { title: "Bank account", text: "Open a corporate account with a local bank." },
      { title: "Tax & social registration", text: "Complete tax and social insurance registration and set up reporting." },
      { title: "Licences & staff", text: "Get sector licences where needed, and register employment contracts and work permits." },
    ] },

  { t: "accordion", tone: "grey", h: "Common questions from Hungarian and EU companies", faqPage: "doing-business",
    items: [
      ["Can a foreigner own 100% of a company?", "In most sectors, yes. Some regulated activities have their own rules, so check with a lawyer."],
      ["How long does registration take?", "Registering a commercial entity is fairly quick, especially online. The total setup time depends on documents, banking and licences."],
      ["Do I need a local director?", "It depends on the structure and the activity. A lawyer can confirm this for your case."],
      ["Which language are documents filed in?", "Official filings are in Azerbaijani. Foreign documents usually need an apostille or legalisation and a certified translation."],
      ["We are an Azerbaijani company. Can you help us set up in Hungary?", "We can explain the general steps, introduce you to Hungarian lawyers, accountants and possible partners, and point you to HIPA and HEPA for official information. A Hungarian lawyer must handle the company registration itself."],
      ["Can AZCHAM register my company?", "No. We refer you to licensed professionals who do the registration, in Azerbaijan or in Hungary."],
    ] },
];

export default function DoingBusiness() {
  return <PageLayout className="page--doing-business" nav="Doing business" title="Doing business in Azerbaijan" eyebrow="Country guide" img="boulevard"
    intro="A practical guide for Hungarian and EU companies to Azerbaijan's economy, regions and business rules, with notes for Azerbaijani companies entering Hungary. General information only, not legal or tax advice." blocks={blocks} />;
}
