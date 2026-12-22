"use client";

import PageLayout from "../../layouts/PageLayout/PageLayout";
import type { Block } from "../../types";
import "./Trade.css";

const blocks: Block[] = [
  { t: "intro", h: "Trade between Hungary and Azerbaijan, in both directions",
    lead: "Hungarian companies sell to and buy from Azerbaijan. Azerbaijani companies use Hungary to reach customers in the EU single market. We help both sides find partners and prepare before goods move.",
    p: [
      "Most problems in this trade come from the wrong partner or from rules discovered too late. Hungary applies EU customs and product rules. Azerbaijan has its own customs code, tariffs and conformity requirements. Goods usually travel a long way, often across the Caspian Sea and the Black Sea.",
      "This page brings together export guides for both directions, the main transport routes, the Business Opportunities Board, producer profiles and trade missions. For a partner search, write to us through the Contact page.",
    ] },

  { t: "tabs", h: "Export guides", d: "General orientation only. For a specific shipment, we refer you to licensed customs brokers and lawyers.",
    items: [
      { label: "Hungary to Azerbaijan", title: "Exporting from Hungary to Azerbaijan", text: "Azerbaijan applies its own customs rules, import duties and VAT, product certification and labelling requirements. Hungarian exporters usually work through a local distributor or agent who knows the market.", points: ["Checking demand and competitors in Azerbaijan", "Finding a distributor or agent", "Azerbaijani customs declaration and duties", "Certification and labelling requirements", "Transport route and Incoterms", "Payment terms and currency (AZN)"] },
      { label: "Azerbaijan to Hungary & EU", title: "Exporting from Azerbaijan to Hungary and the EU", text: "Goods entering Hungary are cleared under EU customs rules and then circulate freely in the EU single market. Products must meet EU requirements, for example on food safety, plant health or CE marking.", points: ["EU customs declaration and import duties", "EU product standards and CE marking", "Food safety and plant health rules", "Labelling in Hungarian or the language of the target market", "Finding importers and distributors in Hungary", "Pricing in HUF or EUR"] },
      { label: "Logistics", title: "Moving goods between the two countries", text: "There is no single standard route. Companies choose between rail, road, sea and air depending on the goods, volume and time.", points: ["Middle Corridor through the Caspian and the South Caucasus", "Black Sea ports in Georgia and Romania", "Road and rail via Türkiye", "Air freight on the Budapest–Baku route", "Freight forwarders in both countries", "Warehousing and consolidation"] },
    ] },

  { t: "explorer", tone: "grey", h: "Transport routes between Hungary and Azerbaijan", d: "Select a route to see how goods can move between the two countries.",
    items: [
      { label: "Middle Corridor", title: "Middle Corridor (Trans-Caspian route)", text: "Links Central Asia and China with Europe across the Caspian Sea, Azerbaijan and Georgia, then onward by sea or land. Hungarian and Azerbaijani cargo can use parts of it.", points: ["Caspian ferry connections to the Port of Baku at Alat", "Rail from Azerbaijan to Georgia", "Onward routes via the Black Sea or Türkiye", "Rail and road links into Hungary"] },
      { label: "Black Sea ports", title: "Black Sea ports", text: "Cargo between the South Caucasus and Central Europe often crosses the Black Sea between Georgian ports and ports in Romania or Bulgaria, then continues by rail or road to Hungary.", points: ["Georgian ports of Poti and Batumi", "Ro-ro and container links across the Black Sea", "Onward rail and road from Romania to Hungary"] },
      { label: "Via Türkiye", title: "Road and rail via Türkiye", text: "Goods can travel overland through Georgia and Türkiye, then through the Balkans to Hungary.", points: ["Baku–Tbilisi–Kars railway", "Road freight through Türkiye and the Balkans", "Transit procedures in several countries"] },
      { label: "Air freight", title: "Air freight", text: "Direct flights between Budapest and Baku are an option for small, urgent or high-value shipments.", points: ["Samples and spare parts", "Pharmaceuticals and medical goods", "Express shipments"] },
    ] },

  { t: "cards", h: "Business opportunities board", d: "Companies will post trade needs here. Our team checks the company and the listing before it goes online. The board opens with the Member Portal; these are the listing types it will carry.", cols: 3,
    items: [
      { icon: "truck", title: "Looking for distributors", text: "A producer in one country seeks a distributor or agent in the other." },
      { icon: "factory", title: "Looking for suppliers", text: "A buyer seeks suppliers of products, materials or services." },
      { icon: "ship", title: "Offering products", text: "A manufacturer offers products for export to Hungary, Azerbaijan or the wider EU." },
      { icon: "briefcase", title: "Manufacturing partners", text: "A company seeks contract manufacturing or joint production in either country." },
      { icon: "handshake", title: "Joint ventures", text: "A company seeks a partner with a local presence and contacts in the other country." },
      { icon: "chart", title: "Seeking investors", text: "A company or project seeks equity or a strategic investor." },
    ] },

  { t: "split", tone: "grey", h: "Producer profiles", img: "agriculture",
    p: ["Producer profiles will present Azerbaijani producers to buyers in Hungary and the EU, and Hungarian producers to buyers in Azerbaijan. Members can use them as one more sales channel.", "Each profile shows the product range, current export markets, certificates held, minimum order quantity, production capacity and contact details."],
    points: ["Food & agriculture", "Beverages", "Fruit & nuts", "Agricultural machinery", "Industrial products", "Chemicals", "Pharmaceuticals", "Construction materials", "Water technology", "Carpets & handicrafts"] },

  { t: "columns", h: "How a trade mission works", d: "AZCHAM organises missions from Budapest to Baku and delegations from Azerbaijan to Hungary. The mission calendar will be published here and in the newsletter.", link: ["Ask about partner search", "/contact?inquiry-type=Trade%20%26%20export", "contact-form"],
    items: [
      { title: "Announcement", text: "We announce the destination, dates, sectors and conditions on the website and in the newsletter." },
      { title: "Application", text: "Companies apply with a short profile and say which partners they want to meet." },
      { title: "Preparation", text: "We prepare a briefing and arrange one-to-one meetings with companies at the destination." },
      { title: "Mission", text: "Participants attend briefings, company visits and pre-arranged B2B meetings." },
      { title: "Report & follow-up", text: "We publish a short mission report and help participants follow up their contacts." },
    ] },


  { t: "accordion", tone: "grey", h: "Trade questions", faqPage: "trade",
    items: [
      ["Can AZCHAM clear my goods through customs?", "No. Customs clearance in Hungary or Azerbaijan is done by licensed customs brokers. We give general guidance and refer you to brokers we know."],
      ["How are opportunity listings checked?", "Our team checks the company and the content of each listing before it is published."],
      ["Can non-members post opportunities?", "Posting is planned mainly for members. Non-members may be able to post for a fee, to be announced."],
      ["Do you issue Certificates of Origin?", "No. AZCHAM is a private association and does not issue them. We can tell you which authority issues them in Hungary or Azerbaijan."],
    ] },
];

export default function Trade() {
  return <PageLayout className="page--trade" nav="Business & trade" title="Business & trade" eyebrow="Trade & export" img="port"
    intro="Partners, routes and practical guidance for trade between Hungary and Azerbaijan." blocks={blocks} />;
}
