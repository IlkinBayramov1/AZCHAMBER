import PageLayout from "../../layouts/PageLayout/PageLayout";
import { s } from "../../utils";
import type { Block } from "../../types";
import "./Resources.css";

const blocks: Block[] = [
  { t: "intro", eyebrow: "Resources", h: "AZ Chamber's information centre",
    lead: "Guides, reports, templates and data for doing business in and with Azerbaijan — searchable, filterable and regularly reviewed.",
    p: ["For example, a foreign investor planning to open a company in Azerbaijan will find a step-by-step guide here, along with links to official sources and the option to request a referral to a licensed adviser.", "Some resources are public; others are reserved for members. Every document shows its publication date and language."],
    facts: [["Access", "Public & members-only"], ["Formats", "PDF · DOCX · Articles"], ["Languages", "EN · AZ · RU"]] },

  { t: "filter", tone: "grey", eyebrow: "Library", h: "Resource library", d: "The library structure at launch. Documents will be added as they are published.",
    cats: s("Guides|Reports|Templates|Regulatory"),
    items: [
      { cat: "Guides", title: "Business Guide: Starting a Company", text: "Legal forms, registration steps, banking and first obligations.", meta: "Public · PDF" },
      { cat: "Guides", title: "Investment Guide", text: "Investment environment, sectors, zones and the investment process.", meta: "Public · PDF" },
      { cat: "Guides", title: "Export Guide", text: "Export readiness, procedures, documents and target markets.", meta: "Public · PDF" },
      { cat: "Guides", title: "Import Guide", text: "Customs, duties, certification and distribution in Azerbaijan.", meta: "Public · PDF" },
      { cat: "Guides", title: "Tax Guide", text: "Overview of main taxes, reporting and incentive regimes.", meta: "Public · PDF" },
      { cat: "Reports", title: "Country Report: Azerbaijan", text: "Economy, trade, investment and business environment.", meta: "Members · PDF" },
      { cat: "Reports", title: "Industry Reports", text: "In-depth sector studies.", meta: "Members · PDF" },
      { cat: "Templates", title: "Templates & Documents", text: "NDA, letter of intent and meeting templates for members.", meta: "Members · DOCX" },
      { cat: "Regulatory", title: "Legal & Regulatory Updates", text: "Summaries of changes affecting business.", meta: "Public · Article" },
    ] },

  { t: "cards", eyebrow: "Academy", h: "AZ Chamber Academy", d: "Practical training for managers, exporters and entrepreneurs. Certificates are issued only on completion of real training and assessment.", cols: 3,
    items: [
      { icon: "globe", title: "International Trade", text: "Incoterms, contracts, payments and trade documents." },
      { icon: "ship", title: "Export Management", text: "From export readiness to managing foreign distributors." },
      { icon: "chart", title: "Business Development", text: "Sales, partnerships and market expansion." },
      { icon: "shield", title: "Corporate Governance", text: "Boards, compliance and transparency." },
      { icon: "spark", title: "Entrepreneurship", text: "Building and scaling a company." },
      { icon: "users", title: "Leadership", text: "Leading teams and organisations." },
      { icon: "handshake", title: "Negotiation Skills", text: "Preparing and conducting business negotiations." },
      { icon: "briefcase", title: "Investment Fundamentals", text: "Understanding investment, valuation and due diligence." },
      { icon: "cpu", title: "Digital Transformation", text: "Digital tools, processes and business models." },
    ] },

  { t: "columns", tone: "navy", eyebrow: "Academy formats", h: "How we teach",
    items: [
      { title: "Online courses", text: "Self-paced courses available in the Member Portal." },
      { title: "Live webinars", text: "Interactive online sessions with experts." },
      { title: "Workshops", text: "In-person, practical workshops led by practitioners." },
      { title: "Corporate programmes", text: "Tailored training for company teams." },
    ] },

  { t: "split", eyebrow: "Data", h: "Business Intelligence Center", img: "office",
    p: ["The Business Intelligence Center will bring together economic indicators, trade statistics, import and export trends, sector performance and investment statistics.", "Every dataset carries its source and date, and an interactive dashboard is planned for a later phase."],
    points: ["Economic indicators", "Trade statistics", "Import/export trends", "Sector performance", "Investment statistics", "Business confidence surveys", "Regional comparisons"] },

  { t: "accordion", tone: "ivory", eyebrow: "FAQ", h: "Resource questions",
    items: [
      ["How do I access members-only resources?", "Log in to the Member Portal. Members-only documents are marked in the library."],
      ["How often are guides updated?", "Guides are reviewed regularly and show their last update date."],
      ["Are the guides legal advice?", "No. They provide general information. For specific cases, consult a licensed adviser."],
    ] },
];

export default function Resources() {
  return <PageLayout className="page--resources" nav="Resources" title="Resources" eyebrow="Information centre" img="office"
    intro="Guides, reports, templates and training for doing business in and with Azerbaijan." blocks={blocks} />;
}
