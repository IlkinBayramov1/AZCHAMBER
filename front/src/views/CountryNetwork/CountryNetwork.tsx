"use client";

import PageLayout from "../../layouts/PageLayout/PageLayout";
import { s } from "../../utils";
import type { Block } from "../../types";
import "./CountryNetwork.css";

const blocks: Block[] = [
  { t: "intro", h: "One chamber, working in Hungary and Azerbaijan",
    lead: "AZCHAM is registered in Hungary and works from an office in Budapest. We plan to add contact points in Hungarian regional cities and in Baku. These are not yet open.",
    p: ["All members belong to one network, with one member directory and one events calendar, wherever they are based. The Budapest office handles membership, introductions, events and trade missions for both countries.", "The planned locations listed below are intentions, not open offices or confirmed partners. We will announce each one when it opens, with its address and contact person."] },

  { t: "table", tone: "grey", h: "Where we work", d: "Only the Budapest office and online services are active at present.",
    head: s("Location|Status|Notes"),
    rows: [
      ["Budapest", "Active", "Registered office. Address to be announced"],
      ["Hungarian regional cities", "Planned", "Not yet operational. Locations to be announced"],
      ["Baku", "Planned", "Not yet operational. Contact point for members in Azerbaijan"],
      ["Online", "Active", "Briefings, introductions and some events, run from Budapest"],
    ] },

  { t: "cards", h: "Budapest office and planned contact points", cols: 2,
    items: [
      { icon: "building", title: "Budapest office", text: "Runs membership, the member directory, B2B introductions, events and Budapest–Baku trade missions." },
      { icon: "map", title: "Regional contact points", text: "Planned. Would meet companies outside Budapest and pass their requests to the Budapest office." },
      { icon: "pin", title: "Baku contact point", text: "Planned. Would support members on visits to Azerbaijan and help with meetings and events in Baku." },
      { icon: "shield", title: "Shared standards", text: "Every location would follow the same membership rules, service standards and data protection policy." },
    ] },

  { t: "cards", tone: "grey", h: "What each location will offer", cols: 4,
    items: [
      { icon: "map", title: "Local information", text: "Briefings on the local market and business rules." },
      { icon: "building", title: "Contact point", text: "A named person and, where possible, a meeting room." },
      { icon: "users", title: "Membership", text: "Help joining AZCHAM and using member services." },
      { icon: "briefcase", title: "Services", text: "Introductions and referrals to service providers." },
      { icon: "chart", title: "Investment", text: "Information on projects and official sources." },
      { icon: "calendar", title: "Events", text: "Local events and visiting delegations." },
      { icon: "handshake", title: "Introductions", text: "Meetings with local companies and professionals." },
      { icon: "mail", title: "Contact", text: "Contact details, to be announced when each opens." },
    ] },

  { t: "explorer", h: "Roles in the network", d: "Names will be published once people are appointed.",
    items: [
      { label: "Office Manager", title: "Budapest Office Manager", text: "Runs day-to-day work at the Budapest office. Name to be announced.", points: ["Member services", "Events and missions", "Contact with institutions", "Reporting to the board"] },
      { label: "Regional Contact", title: "Regional Contact Person (planned)", text: "Would be the first point of contact for companies in a Hungarian regional city.", points: ["Member relations", "Local outreach", "Event support"] },
      { label: "Baku Contact", title: "Baku Contact Person (planned)", text: "Would support members in Azerbaijan and Hungarian members visiting Baku.", points: ["Meetings and visits", "Event support", "Local referrals", "Communications"] },
      { label: "Advisory Board", title: "Advisory Board", text: "Business people from both countries advising the chamber. Members to be announced.", points: ["Market knowledge", "Contacts", "Advice on priorities"] },
    ] },

  { t: "columns", tone: "grey", h: "Hosting a contact point", d: "How an organisation can become an AZCHAM contact point.", link: ["Offer to host a contact point", "/contact?inquiry-type=Partnership", "contact-form"],
    items: [
      { title: "Application", text: "Tell us about your organisation, your city and how you would host a contact point." },
      { title: "Assessment", text: "We look at your experience, your local contacts and how you are run." },
      { title: "Work plan", text: "Together we agree what the contact point would do for members and events." },
      { title: "Agreement", text: "We sign an agreement that sets out roles and standards." },
      { title: "Opening", text: "We announce the contact point to members, with its address and contact person." },
    ] },


  { t: "accordion", h: "Network questions", faqPage: "country-network",
    items: [
      ["Where is AZCHAM's office?", "In Budapest. The address will be published on the Contact page."],
      ["Is there an office in Baku?", "Not yet. A contact point in Baku is planned. Until it opens, the Budapest office supports members in both countries."],
      ["Can my organisation host a contact point?", "Yes. Write to us through the Contact page. We look for organisations with good local business contacts and experience with Hungary and Azerbaijan."],
    ] },
];

export default function CountryNetwork() {
  return <PageLayout className="page--country-network" nav="Our network" title="Our network" eyebrow="Hungary and Azerbaijan" img="hero3"
    intro="Our office is in Budapest. Contact points in Hungarian regional cities and in Baku are planned but not yet open." blocks={blocks} />;
}
