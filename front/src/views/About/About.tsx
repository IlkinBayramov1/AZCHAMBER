"use client";

import PageLayout from "../../layouts/PageLayout/PageLayout";
import { s } from "../../utils";
import type { Block } from "../../types";
import "./About.css";

const blocks: Block[] = [
  { t: "intro", eyebrow: "Who we are", h: "A Budapest business association for Hungary–Azerbaijan trade",
    lead: "AZCHAM, the Azerbaijan Chamber of Commerce in Hungary, helps companies do business between Hungary and Azerbaijan, in both directions. We introduce members to partners, share market information and organise events and trade missions.",
    p: [
      "Our members are Hungarian companies that want to sell to, buy from or invest in Azerbaijan, and Azerbaijani companies that want to enter Hungary and, through Hungary, the EU single market. We also welcome companies from other countries active between the two, as well as professionals, universities and institutions with ties to both countries. We work in English, Hungarian and Azerbaijani.",
      "AZCHAM is an independent, non-profit, membership-based association registered in Hungary, with its office in Budapest. It is not a government body. It is not affiliated with the Hungarian Chamber of Commerce and Industry (MKIK), the Azerbaijan Chamber of Commerce and Industry, either embassy or any state institution of Hungary or Azerbaijan. Where a member needs an official body, such as an embassy, HIPA, HEPA, AZPROMO or an ASAN service centre, we point them to the right one.",
      "The two countries signed a strategic partnership declaration in 2014, and Hungary has been an observer in the Organization of Turkic States since 2018. Hungary's MOL Group holds stakes in the Azeri–Chirag–Gunashli field and the Baku–Tbilisi–Ceyhan pipeline, and direct flights connect Budapest and Baku. We want more small and medium-sized companies on both sides to take part in this relationship.",
    ] },

  { t: "feature", img: "skyline", eyebrow: "Mission and vision", h: "Why we exist",
    quote: "To help Hungarian and Azerbaijani companies find each other, understand each other's markets and do business together.",
    text: "We want a company in Debrecen or Ganja to be able to ask one organisation who to talk to in the other country, and get a useful answer." },

  { t: "cards", eyebrow: "Our values", h: "How we work", d: "These principles guide how we serve members, choose service providers and speak for our members.", cols: 4,
    items: [
      { icon: "shield", title: "Integrity", text: "We act honestly, declare conflicts of interest and do what we tell members we will do." },
      { icon: "search", title: "Transparency", text: "Clear rules, published terms and sourced information. We do not present unverified claims as fact." },
      { icon: "briefcase", title: "Professionalism", text: "We reply promptly, prepare meetings properly and keep members' business confidential." },
      { icon: "spark", title: "Practical help", text: "We focus on concrete requests: a contact, a document, a meeting, an interpreter." },
      { icon: "users", title: "Collaboration", text: "We work alongside official bodies and other associations and refer members to them when they are the right place to go." },
      { icon: "globe", title: "Both directions", text: "We give the same attention to Hungarian companies going to Azerbaijan and Azerbaijani companies coming to Hungary." },
      { icon: "leaf", title: "Responsible business", text: "We encourage members to follow EU and Azerbaijani rules on labour, environment and anti-corruption." },
      { icon: "handshake", title: "Members first", text: "We judge every service, event and publication by what it gives our members." },
    ] },

  { t: "columns", tone: "navy", eyebrow: "Our model", h: "Four roles in one association",
    items: [
      { title: "Business association", text: "Brings Hungarian and Azerbaijani companies together in one membership and raises their common issues with the relevant institutions." },
      { title: "Practical support", text: "Helps members find partners, interpreters, lawyers, accountants and other vetted service providers in Hungary and Azerbaijan." },
      { title: "Member network", text: "Runs the member directory, B2B introductions, events in Budapest, some in Baku and some online, and Budapest–Baku trade missions." },
      { title: "Information", text: "Publishes news, market briefings and practical notes on doing business in each country." },
    ] },

  { t: "tabs", eyebrow: "What we do", h: "Our areas of activity",
    items: [
      { label: "Representation", title: "Representing members", text: "When several members face the same problem, such as a visa delay, a certification question or a customs procedure, we collect the details and raise it with the institution responsible.", points: ["Member surveys and feedback", "Short written summaries of common issues", "Meetings with relevant institutions", "Reports back to members"] },
      { label: "Trade", title: "Trade between Hungary and Azerbaijan", text: "We help members find buyers and suppliers in the other country, explain the main procedures and organise trade missions between Budapest and Baku.", points: ["Buyer and supplier search", "Guidance on documents and procedures", "Trade missions and delegations", "Referrals to HEPA and AZPROMO"] },
      { label: "Investment", title: "Investment in both directions", text: "We give investors a first picture of the other market and introduce them to possible local partners and advisers. Official investment support stays with HIPA and AZPROMO, and we refer members to them.", points: ["Sector briefings", "Introductions to local partners", "Help planning visits", "Referrals to official bodies"] },
      { label: "Networking", title: "Introductions and events", text: "We hold events in Budapest, some in Baku and some online, and arrange introductions between members who have a reason to meet.", points: ["Member directory", "Prepared introductions", "B2B matchmaking", "Networking events"] },
      { label: "Information", title: "Market information", text: "We publish news and briefings on business conditions in Hungary and Azerbaijan, written for companies that are new to the other country.", points: ["Country briefings", "Sector notes", "Seminars and online briefings", "Newsletter"] },
      { label: "Service providers", title: "Finding service providers", text: "Companies working across the two countries often need an interpreter, a lawyer or an accountant they can trust. We keep a list of vetted providers and pass on contacts.", points: ["Interpreters and translators", "Lawyers and notaries", "Accountants and tax advisers", "Logistics and relocation services"] },
    ] },

  { t: "explorer", tone: "grey", eyebrow: "Governance", h: "Leadership and governance", d: "AZCHAM is governed by its statutes under Hungarian law. Names and biographies will be published once people are formally appointed.",
    items: [
      { label: "President", title: "President", text: "Represents AZCHAM externally, chairs the Board and leads its general direction.", points: ["Chairs Board meetings", "Represents AZCHAM in Hungary and Azerbaijan", "Oversees strategy", "Name to be announced"] },
      { label: "Board", title: "Board", text: "The governing body responsible for strategy, budget, membership policy and oversight of the office.", points: ["Approves strategy and budget", "Approves membership fees and categories", "Oversees the Executive Director", "Applies the conflict of interest policy"] },
      { label: "Executive Director", title: "Executive Director", text: "Runs the Budapest office day to day and is responsible for services to members.", points: ["Runs operations and services", "Leads the office team", "Reports to the Board", "Name to be announced"] },
      { label: "Office team", title: "Office team", text: "Staff responsible for membership, events, communications, finance and contacts with Azerbaijan.", points: ["Membership", "Introductions and services", "Events and communications", "Finance and administration"] },
      { label: "Advisory Board", title: "Advisory Board", text: "Business people and specialists with experience in both countries who advise the Board on sectors and priorities.", points: ["Advice on priorities", "Sector knowledge", "Experience in Hungary and Azerbaijan", "Non-executive role"] },
      { label: "Contacts in Azerbaijan", title: "Contacts in Azerbaijan", text: "Members and volunteers who help AZCHAM reach companies in Baku, Ganja, Sumgait and other cities.", points: ["Outreach to Azerbaijani companies", "Help with events in Azerbaijan", "Local information", "Feedback from Azerbaijani members"] },
    ] },

  { t: "cards", eyebrow: "Industry committees", h: "Industry committees", d: "Committees bring together members from one sector to discuss common problems and agree joint positions, which the Board approves before they are issued.", cols: 4,
    items: [
      { icon: "bolt", title: "Energy and renewables", text: "Power, renewables and the planned Black Sea electricity cable." },
      { icon: "factory", title: "Oil and gas services", text: "Engineering, equipment and services for the oil and gas industry." },
      { icon: "leaf", title: "Agriculture and food", text: "Farming, food processing and food exports." },
      { icon: "globe", title: "Water management", text: "Irrigation, water supply and treatment." },
      { icon: "shield", title: "Pharmaceuticals and healthcare", text: "Medicines, medical devices and health services." },
      { icon: "cpu", title: "ICT", text: "Software, IT services and digital government." },
      { icon: "truck", title: "Logistics and transport", text: "The Middle Corridor, rail, road, air freight and warehousing." },
      { icon: "building", title: "Construction and engineering", text: "Construction, design and building materials." },
      { icon: "book", title: "Education", text: "Universities, student exchange and vocational training." },
      { icon: "map", title: "Tourism", text: "Travel between Hungary and Azerbaijan, hotels and tour operators." },
      { icon: "ship", title: "Manufacturing and machinery", text: "Machinery, components and industrial supply." },
      { icon: "users", title: "SMEs", text: "Problems small companies face when working in the other country." },
    ] },

  { t: "process", tone: "ivory", eyebrow: "How committees work", h: "From a member's issue to a recommendation",
    items: [
      { title: "Issue raised", text: "A member raises a problem affecting their sector, for example a certification requirement, a visa procedure or a customs rule." },
      { title: "Discussion", text: "The committee chair brings the members concerned together to discuss the issue, collect facts and hear different views." },
      { title: "Joint position", text: "The committee writes a short joint position or recommendation that reflects its members' views." },
      { title: "Approval", text: "The Board reviews and approves the position before it is issued in AZCHAM's name." },
      { title: "Follow-up", text: "AZCHAM sends the recommendation to the institutions concerned and reports back to members on the response." },
    ] },

  { t: "list", eyebrow: "Accountability", h: "Reports and policies", files: true, items: s("Annual Activity Report|Financial Report|Membership Report|Business Environment Report|Strategic Development Report|Charter & Articles of Association|Code of Conduct|Conflict of Interest Policy|Privacy Policy|Complaints and Dispute Resolution Policy|Membership Fee Policy|Terms of Use"), note: "These are placeholder files. Final documents will replace them as they are adopted and after each reporting period." },

  { t: "accordion", tone: "grey", eyebrow: "FAQ", h: "Frequently asked questions", faqPage: "about",
    items: [
      ["What is AZCHAM?", "The Azerbaijan Chamber of Commerce in Hungary: an independent, non-profit business association based in Budapest that supports trade and investment between Hungary and Azerbaijan in both directions."],
      ["Is AZCHAM a government body?", "No. It is a private association registered in Hungary. It is not affiliated with MKIK, the Azerbaijan Chamber of Commerce and Industry, either embassy or any state institution."],
      ["Who can become a member?", "Hungarian and Azerbaijani companies, companies from other countries active between the two, individual professionals and institutions such as universities and associations."],
      ["How does membership work?", "You apply online. We review and verify the application. Approved applicants sign a membership agreement, pay the fee and get access to the Member Portal."],
      ["Are services paid?", "Some services are included in membership. Others, such as organising a programme of meetings, are quoted separately."],
      ["Can my organisation become a partner?", "Yes. Associations, universities and companies can propose a partnership through the Partnerships page."],
    ] },
];

export default function About() {
  return <PageLayout className="page--about" nav="About us" title="About AZCHAM" eyebrow="About us" img="skyline"
    intro="The Azerbaijan Chamber of Commerce in Hungary is a Budapest business association that helps companies trade and invest between Hungary and Azerbaijan." blocks={blocks} />;
}
