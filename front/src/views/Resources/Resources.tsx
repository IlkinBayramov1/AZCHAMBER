"use client";

import PageLayout from "../../layouts/PageLayout/PageLayout";
import { s } from "../../utils";
import type { Block } from "../../types";
import "./Resources.css";

const blocks: Block[] = [
  { t: "intro", h: "Guides and documents for Hungary–Azerbaijan business",
    lead: "Guides, reports and templates for companies trading or investing between Hungary and Azerbaijan. The library is being built, and documents will appear here as we publish them.",
    p: ["For example, a Hungarian food producer planning its first shipment to Baku will find a guide to Azerbaijani import rules, links to official sources and a way to ask us for a customs broker or lawyer. An Azerbaijani company opening an office in Budapest will find the same for Hungary.", "Some documents will be public and others for members only. Each one shows its publication date and language."] },

  { t: "filter", tone: "grey", h: "Resource library", d: "The planned library structure. These items are placeholders and cannot be downloaded yet.",
    cats: s("Guides|Reports|Templates|Regulatory"),
    items: [
      { cat: "Guides", title: "Setting up a company in Azerbaijan", text: "Legal forms, registration steps, banking and first obligations, for Hungarian and EU companies.", meta: "Public · PDF · Coming soon" },
      { cat: "Guides", title: "Setting up a company in Hungary", text: "Legal forms, registration, tax and residence permits, for Azerbaijani companies.", meta: "Public · PDF · Coming soon" },
      { cat: "Guides", title: "Exporting from Hungary to Azerbaijan", text: "Documents, customs, certification and finding buyers.", meta: "Public · PDF · Coming soon" },
      { cat: "Guides", title: "Selling to the EU through Hungary", text: "EU rules, customs and distribution for Azerbaijani exporters.", meta: "Public · PDF · Coming soon" },
      { cat: "Guides", title: "Tax basics in both countries", text: "Main taxes, reporting and where to check current rates.", meta: "Public · PDF · Coming soon" },
      { cat: "Reports", title: "Country briefing: Azerbaijan", text: "Economy, trade and business conditions, written for Hungarian companies.", meta: "Members · PDF · Coming soon" },
      { cat: "Reports", title: "Sector briefings", text: "Short studies on energy, agriculture, water, ICT and logistics in the corridor.", meta: "Members · PDF · Coming soon" },
      { cat: "Templates", title: "Templates for members", text: "NDA, letter of intent and meeting note templates in English.", meta: "Members · DOCX · Coming soon" },
      { cat: "Regulatory", title: "Rule changes", text: "Short summaries of new rules that affect business between the two countries.", meta: "Public · Article · Coming soon" },
    ] },

  { t: "cards", h: "Briefings and workshops", d: "Short practical sessions for managers and exporters working between Hungary and Azerbaijan. Topics and dates will be announced in the events calendar.", cols: 3,
    items: [
      { icon: "globe", title: "Trading with Azerbaijan", text: "Incoterms, contracts, payments and trade documents." },
      { icon: "ship", title: "Exporting to the EU", text: "EU rules and distribution for Azerbaijani companies." },
      { icon: "chart", title: "Finding partners", text: "How to prepare for B2B meetings and trade missions." },
      { icon: "shield", title: "Compliance", text: "Sanctions screening, anti-corruption rules and data protection." },
      { icon: "spark", title: "Public funding", text: "Where to find official export and investment support in each country." },
      { icon: "users", title: "Working across cultures", text: "Business customs in Hungary and Azerbaijan." },
      { icon: "handshake", title: "Negotiation", text: "Preparing for negotiations with partners from the other country." },
      { icon: "briefcase", title: "Investment basics", text: "Due diligence and choosing advisers in a new market." },
      { icon: "cpu", title: "Digital procedures", text: "Online registration, tax and customs systems in both countries." },
    ] },

  { t: "columns", tone: "grey", h: "How sessions run", d: "Four formats, depending on the topic and the audience.",
    items: [
      { title: "Recorded briefings", text: "Short recordings members can watch in the Member Portal." },
      { title: "Live webinars", text: "Online sessions with a speaker and time for questions." },
      { title: "Workshops", text: "In-person workshops in Budapest, and some in Baku." },
      { title: "Company briefings", text: "A session for one company's team, on request." },
    ] },

  { t: "split", h: "Trade and market data", img: "office",
    p: ["We plan to collect basic data on trade and investment between Hungary and Azerbaijan, taken from official sources such as the Hungarian Central Statistical Office (KSH) and Azerbaijan's State Statistical Committee.", "Each dataset will show its source and date. An online dashboard may follow later."],
    points: ["Economic indicators", "Bilateral trade", "Import and export trends", "Sector data", "Investment data", "Member surveys", "Comparisons between the two countries"] },

  { t: "accordion", h: "Resource questions", faqPage: "resources",
    items: [
      ["How do I get members-only documents?", "Log in to the Member Portal. Members-only documents are marked in the library."],
      ["How often are guides updated?", "We review guides regularly, and each shows the date it was last updated."],
      ["Are the guides legal advice?", "No. They give general information. For your own case, ask a licensed adviser in the country concerned."],
    ] },
];

export default function Resources() {
  return <PageLayout className="page--resources" nav="Resources" title="Resources" eyebrow="Information centre" img="office"
    intro="Guides, reports, templates and briefings for business between Hungary and Azerbaijan." blocks={blocks} />;
}
