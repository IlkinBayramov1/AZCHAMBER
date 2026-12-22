"use client";

import PageLayout from "../../layouts/PageLayout/PageLayout";
import { s } from "../../utils";
import type { Block, Panel } from "../../types";
import "./Services.css";

/** Each service links to the Contact page with "Business services" already selected. */
const withRequestLinks = (items: Panel[]): Panel[] =>
  items.map((x) => ({ ...x, link: ["Request this service", "/contact?inquiry-type=Business%20services", "contact-form"] }));

const blocks: Block[] = [
  { t: "intro", h: "Practical help for business between Hungary and Azerbaijan",
    lead: "Our services are for companies with a concrete task: finding a partner in the other country, getting reliable information before a decision, or preparing a business trip to Budapest or Baku.",
    p: [
      "A small team in Budapest does part of the work itself and refers the rest to service providers we have checked. Anything that needs a licence, such as company registration, legal advice, tax filing, customs clearance or certified translation, is done by authorised firms. We introduce you and stay in touch, so you have one contact at the chamber.",
      "Every request follows the same steps. We ask what you need, send a written quotation, agree the scope with you, do the work and check in with you afterwards.",
    ] },

  { t: "explorer", tone: "grey", h: "Service directory", dynamicServices: true, d: "Select a service to see what is included, then request it through the Contact page.",
    items: withRequestLinks([
      { label: "Market briefings", title: "Market briefings", text: "Short written or spoken briefings on Azerbaijan for Hungarian companies, and on Hungary and the EU market for Azerbaijani companies. We focus on the questions you need answered first.", points: ["Country briefing on Azerbaijan or Hungary", "Sector overview", "Main competitors and price levels", "Rules and permits to check before entry", "Business customs and meeting etiquette", "Sources for further reading"] },
      { label: "Partner search & B2B introductions", title: "Partner search & B2B introductions", text: "We look for suitable companies in the other country, ask whether they are interested and set up meetings. You receive a shortlist, not a list of addresses.", points: ["Distributor and agent search", "Supplier search", "Buyer search", "Joint venture partner search", "Checking the counterpart's interest", "One-to-one meetings in person or online", "Introductions within the member network"] },
      { label: "Trade missions & delegations", title: "Trade missions & delegations", text: "Group visits between Budapest and Baku for companies in one or more sectors, with a meetings programme prepared in advance.", points: ["Outgoing missions from Hungary to Azerbaijan", "Incoming delegations from Azerbaijan to Hungary", "Pre-arranged B2B meetings", "Company and site visits", "Briefing before departure", "Follow-up after the mission"] },
      { label: "Event participation", title: "Event participation", text: "Help to take part in business forums, trade fairs and sector events in Hungary and Azerbaijan, including our own events in Budapest, some in Baku and some online.", points: ["Places at AZCHAM events", "Speaking and panel opportunities", "Trade fair participation in either country", "Meeting arrangements at fairs", "Event information for members"] },
      { label: "Investment enquiries", title: "Investment enquiries", text: "First orientation for companies considering an investment in Hungary or Azerbaijan. Where official support is relevant, we refer you to HIPA in Hungary or AZPROMO in Azerbaijan.", points: ["Initial information on the investment climate", "Questions to clarify before a site visit", "Introductions to possible local partners", "Site visit programme", "Referral to official investment promotion bodies"] },
      { label: "Company setup referrals", title: "Company setup referrals", text: "AZCHAM does not register companies. We explain the general steps in Hungary or Azerbaijan and refer you to lawyers and accountants who do the registration.", points: ["Overview of the registration steps", "Referral to registration lawyers", "Referral to accountants", "Information on Azerbaijan's ASAN service centres", "Office space contacts in Budapest or Baku"] },
      { label: "Interpreter & translation referrals", title: "Interpreter & translation referrals", text: "We refer you to interpreters and translators working between Hungarian, Azerbaijani and English, for meetings, documents and visits.", points: ["Meeting and negotiation interpreters", "Document translation", "Certified translation through authorised providers", "Interpreters for missions and site visits"] },
      { label: "Legal & tax adviser referrals", title: "Legal & tax adviser referrals", text: "We refer you to licensed lawyers, tax advisers and accountants in Hungary or Azerbaijan. They contract with you directly; AZCHAM does not give legal or tax advice.", points: ["Lawyers for contracts and disputes", "Tax advisers", "Accountants and payroll providers", "Notaries", "Advisers on employment and residence permits"] },
      { label: "Invitation letters for business trips", title: "Invitation letters for business trips", text: "For an AZCHAM event or trade mission, we can issue an invitation letter confirming your participation. AZCHAM does not issue visas. Visa decisions are made only by the consular authorities of the country concerned.", points: ["Invitation letter for a chamber event", "Invitation letter for a trade mission", "Programme confirmation for the visit", "General information on where to apply for a visa"] },
      { label: "Member promotion", title: "Member promotion", text: "Members can present their company, products and news to the chamber's audience in both countries.", points: ["Member profile in the directory", "Member news in the newsletter", "Member spotlight articles", "Presentation slots at events", "Posts on AZCHAM's social media", "Event sponsorship"] },
    ]) },

  { t: "feature", img: "ship", h: "How a service works in practice",
    quote: "A Hungarian maker of food processing equipment wants to sell in Azerbaijan. Where should it start?",
    text: "We would prepare a short market briefing, draw up a list of possible distributors and food producers, ask them whether they want to meet, arrange meetings in Baku and refer the company to an interpreter and a customs broker. This example is illustrative and does not describe a real client.",
    points: ["Market briefing", "Distributor shortlist", "Prepared B2B meetings in Baku", "Interpreter and customs broker referrals", "Follow-up after the visit"] },

  { t: "columns", h: "How a service request works", d: "Six steps from your first message to follow-up after delivery.", link: ["Request a service", "/contact?inquiry-type=Business%20services", "contact-form"],
    items: [
      { title: "Request", text: "Write to us through the Contact page with a few lines about your company and what you need." },
      { title: "Needs assessment", text: "Someone from our Budapest office contacts you to clarify goals, scope and timing." },
      { title: "Quotation", text: "You receive a written quotation with deliverables, timeline and cost." },
      { title: "Agreement", text: "Once you accept, we confirm the scope and name the person responsible for your request." },
      { title: "Delivery", text: "We do the work and keep you informed. Members will be able to follow progress in the portal." },
      { title: "Follow-up", text: "Afterwards we go through the results with you and agree any next steps." },
    ] },

  { t: "table", tone: "grey", h: "Who delivers what", d: "Services that need a licence are delivered only by authorised firms. We make the introduction and remain your contact at the chamber.",
    head: s("Service|Typical deliverable|Delivered by"),
    rows: [
      s("Market briefing|Written note or meeting|AZCHAM"), s("Partner search|Shortlist and arranged meetings|AZCHAM"),
      s("Trade mission|Meetings programme and visits|AZCHAM"), s("Company registration|Registered company|Licensed lawyer in Hungary or Azerbaijan"),
      s("Tax and accounting|Registration and reporting|Licensed accountant or tax adviser"), s("Customs clearance|Cleared goods|Licensed customs broker"),
      s("Certified translation|Certified documents|Authorised translator"), s("Invitation letter|Letter for a chamber event or mission|AZCHAM (visas are issued only by consular authorities)"),
    ] },


  { t: "accordion", h: "Service questions", faqPage: "services",
    items: [
      ["Do I need to be a member to use services?", "No. Services are open to members and non-members. Members pay member rates and their requests are handled first."],
      ["How is pricing determined?", "Each request receives its own quotation based on scope, effort and timing. Fees are to be announced."],
      ["Does AZCHAM register companies?", "No. We explain the general steps and refer you to licensed lawyers and accountants in Hungary or Azerbaijan who carry out the registration."],
      ["Can AZCHAM get me a visa?", "No. We can issue an invitation letter for our own events and trade missions. The visa itself is decided by the consular authorities of the country you are travelling to."],
      ["Can you guarantee a partner or investor?", "No. We find and introduce suitable companies. Whether a deal follows depends on the parties."],
      ["Is my information confidential?", "Yes. We handle what you tell us confidentially and in line with our Privacy Policy."],
    ] },

];

export default function Services() {
  return <PageLayout className="page--services" nav="Services" title="Services" eyebrow="Business services" img="meeting"
    intro="Practical support for Hungarian companies working with Azerbaijan, and Azerbaijani companies working with Hungary." blocks={blocks} />;
}
