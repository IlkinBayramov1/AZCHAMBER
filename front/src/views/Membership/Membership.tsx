"use client";

import PageLayout from "../../layouts/PageLayout/PageLayout";
import { s } from "../../utils";
import type { Block } from "../../types";
import "./Membership.css";

const blocks: Block[] = [
  { t: "intro", h: "Membership for companies working between Hungary and Azerbaijan",
    lead: "Members get introductions to companies in the other country, market information they can check, a listing in our directory and a place in the Hungarian–Azerbaijani business community in Budapest and Baku.",
    p: [
      "We set up membership around the questions companies bring us: who could buy this in Azerbaijan, who could distribute it in Hungary, where to find an interpreter or a lawyer, and what the rules are on the other side.",
      "We verify every member before they join. When we introduce you to another member, that company has been checked and has agreed to our code of conduct.",
    ] },

  { t: "cards", h: "Why become a member", d: "Six groups of benefits, available across the membership categories.", cols: 3,
    items: [
      { icon: "network", title: "Introductions and networking", text: "Tell us who you want to meet in Hungary or Azerbaijan. We shortlist suitable companies, check their interest and arrange the meeting.", points: ["Prepared B2B introductions", "Matchmaking meetings", "Member events in Budapest and Baku"] },
      { icon: "chart", title: "Market entry and trade", text: "Help planning your first steps in the other country.", points: ["Buyer and supplier search", "Trade missions and delegations", "Referrals to official bodies"] },
      { icon: "building", title: "Directory and visibility", text: "A verified profile in a directory that can be searched by sector, country and company size.", points: ["Verified member badge", "Company profile page", "Mentions in the newsletter and at events"] },
      { icon: "book", title: "Information and briefings", text: "Information on Hungary and Azerbaijan with sources and dates.", points: ["Country and sector briefings", "Seminars and online sessions", "News on rules and procedures"] },
      { icon: "scale", title: "Representation", text: "Industry committees raise members' common issues with the institutions concerned.", points: ["Committee participation", "Joint positions", "Follow-up with institutions"] },
      { icon: "handshake", title: "Service providers and offers", text: "Contacts for vetted interpreters, lawyers and accountants, and special terms from other members.", points: ["Vetted service providers", "Member discounts", "Priority event registration"] },
    ] },

  { t: "tiers", tone: "grey", h: "Membership categories", dynamic: true, d: "Choose the category that matches your organisation. Membership types and voting rights are set out in AZCHAM's statutes.",
    note: "Fees will be published in EUR or HUF after the Board approves them, together with any limits and final package terms.",
    items: [
      { name: "Individual", tag: "Professionals", for: "Entrepreneurs, consultants, interpreters and other professionals working with both countries.", points: ["Networking events", "Seminars and briefings", "Member community", "Member newsletter"] },
      { name: "SME", tag: "Small and medium-sized companies", for: "Hungarian and Azerbaijani SMEs looking for partners or customers in the other country.", points: ["Company profile and directory listing", "B2B introductions", "Networking events", "Information for first-time exporters"] },
      { name: "Corporate", tag: "Larger companies", for: "Medium and large companies already active in Hungary or Azerbaijan, or planning to be.", points: ["All SME benefits", "Industry committee seats", "Priority introductions", "Places on trade missions"] },
      { name: "International", tag: "Third countries", for: "Companies from other countries doing business between Hungary and Azerbaijan, with or without an entity in either.", points: ["Market information on both countries", "Introductions in Hungary and Azerbaijan", "Networking events", "Referrals to service providers"] },
      { name: "Institutional", tag: "Organisations", for: "Universities, associations, chambers and other organisations with ties to both countries.", points: ["Joint events and projects", "Contact with member companies", "Speaking at forums", "Committee participation"] },
    ] },

  { t: "table", h: "Compare categories",
    head: s("Benefit|Individual|SME|Corporate|International|Institutional"),
    rows: [
      s("Networking events|✓|✓|✓|✓|✓"), s("Member newsletter|✓|✓|✓|✓|✓"), s("Directory listing|—|✓|✓|✓|✓"),
      s("Company profile page|—|✓|✓|✓|✓"), s("B2B introductions|Limited|✓|Priority|✓|✓"), s("Industry committees|Limited|✓|✓|✓|✓"),
      s("Country and sector briefings|Basic|✓|Full|✓|Full"), s("Promotion to members|—|✓|✓|✓|✓"), s("Market entry support|—|—|✓|✓|—"),
      s("Trade missions and delegations|—|—|✓|✓|✓"), s("Joint projects|—|—|—|—|✓"),
    ],
    note: "✓ included · — not included. Where a level is named, it describes the extent of the benefit." },

  { t: "columns", h: "How to apply", d: "Seven steps from application to active membership.", link: ["Apply for membership", "apply"],
    items: [
      { title: "Apply online", text: "Fill in the online application with your company details, membership category and goals. You receive a confirmation email." },
      { title: "Review", text: "The membership team checks that the application is complete and may contact you with questions." },
      { title: "Verification", text: "We verify your company registration in Hungary, Azerbaijan or elsewhere, using the documents you provide." },
      { title: "Decision", text: "We tell you by email whether the application is approved, and why if it is not." },
      { title: "Agreement", text: "Approved applicants sign the membership agreement and the code of conduct." },
      { title: "Payment", text: "We invoice the membership fee for your category in EUR or HUF. Fees are to be published." },
      { title: "Activation", text: "We activate your Member Portal account, add your profile to the directory and arrange a welcome call." },
    ] },

  { t: "accordion", h: "Membership questions", faqPage: "membership",
    items: [
      ["How long does approval take?", "The timeline will be confirmed at launch. We review complete applications as quickly as we can and tell you at each step where things stand."],
      ["Can an Azerbaijani company join without a Hungarian entity?", "Yes. Companies registered in Azerbaijan or elsewhere can join without a company in Hungary."],
      ["Can several employees use one membership?", "Company memberships allow several users in the Member Portal. The number depends on the category."],
      ["Can my application be rejected?", "Yes, for example if we cannot verify the information or the applicant does not meet the code of conduct. We will tell you the reason."],
      ["How are fees set?", "The Board sets the fees, in EUR or HUF, and publishes them in the Membership Fee Policy. They are not yet announced."],
      ["How long does membership last?", "Membership runs for twelve months from activation and is renewed annually."],
      ["How does renewal work?", "We send reminders by email and in the Member Portal before expiry. You can choose automatic or manual renewal in the Billing section."],
      ["Can I change category later?", "Yes. You can move to a higher category at any time from the Billing section of the Member Portal."],
    ] },
];

export default function Membership() {
  return <PageLayout className="page--membership" nav="Membership" title="Membership" eyebrow="Join AZCHAM" img="team"
    intro="Join a verified network of Hungarian and Azerbaijani companies and the people who work with them." blocks={blocks} />;
}
