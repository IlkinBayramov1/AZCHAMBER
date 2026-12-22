"use client";

import PageLayout from "../../layouts/PageLayout/PageLayout";
import { s } from "../../utils";
import type { Block } from "../../types";
import "./Partnerships.css";

const blocks: Block[] = [
  { t: "intro", h: "Working with other organisations",
    lead: "AZCHAM is a small association. Much of what we do for members depends on cooperation with chambers, associations, universities and companies in Hungary, Azerbaijan and other countries.",
    p: ["Partners help us reach companies in the other country, offer members services from qualified firms and run events and missions that we could not organise alone. In return, partners get access to a business community with ties to both Hungary and Azerbaijan.", "Partnerships with organisations outside the two countries help members reach contacts in other countries."] },

  { t: "cards", tone: "grey", h: "Partner categories", cols: 4,
    items: [
      { icon: "globe", title: "Chambers of commerce", text: "Bilateral and national chambers in Hungary, Azerbaijan and elsewhere." },
      { icon: "users", title: "Business associations", text: "Sector and employers' associations in either country." },
      { icon: "ship", title: "Trade promotion bodies", text: "Export and investment promotion organisations." },
      { icon: "building", title: "Embassies", text: "Commercial and economic sections of embassies." },
      { icon: "shield", title: "Public institutions", text: "Public bodies dealing with trade, investment and small businesses." },
      { icon: "book", title: "Universities", text: "Universities and business schools with students or programmes in both countries." },
      { icon: "chart", title: "Banks & financial institutions", text: "Banks, export credit and development finance." },
      { icon: "briefcase", title: "Consulting firms", text: "Market research and business advisory firms." },
      { icon: "scale", title: "Law firms", text: "Licensed lawyers and tax advisers in Hungary or Azerbaijan." },
      { icon: "truck", title: "Logistics companies", text: "Freight forwarders, carriers and warehouses on the routes between the two countries." },
      { icon: "cpu", title: "Technology companies", text: "Software and digital service partners." },
      { icon: "handshake", title: "Corporate partners", text: "Companies that sponsor or co-host our programmes." },
    ] },

  { t: "tabs", h: "Ways to cooperate",
    items: [
      { label: "MoUs", title: "Memorandums of understanding", img: "meeting", text: "A written framework with a chamber, association or institution that sets out what both sides will do together.", points: ["Agreed objectives", "Exchange of information", "Services for each other's members", "Joint activities"] },
      { label: "Bilateral agreements", title: "Cooperation agreements", img: "team", text: "A more detailed agreement for one programme, such as a joint help desk for companies or a series of events.", points: ["A defined programme", "Responsibilities and resources", "Reporting", "Renewal terms"] },
      { label: "Joint forums", title: "Joint business forums", img: "stage", text: "Forums in Budapest, Baku or online, organised together with a partner and open to both business communities.", points: ["Shared programme", "B2B meetings", "Joint promotion", "Short report afterwards"] },
      { label: "Business missions", title: "Business missions", img: "port", text: "Missions from Hungary to Azerbaijan and delegations from Azerbaijan to Hungary, organised with a partner organisation at the other end.", points: ["Mission planning", "Meetings arranged by the partner", "Travel and venue coordination", "Follow-up"] },
      { label: "Research & exchange", title: "Research and exchange programmes", img: "office", text: "Joint studies with universities and exchange programmes for students, young professionals and entrepreneurs.", points: ["Joint research", "Student and professional exchanges", "Guest lectures", "Publications"] },
    ] },

  { t: "feature", img: "skyline", h: "Only confirmed partners",
    quote: "We list an organisation as a partner only after an agreement has been signed.",
    text: "Possible areas of cooperation are described as possibilities. Names, logos and the type and date of each signed agreement appear in the Our Partners section below as agreements are concluded." },

  { t: "partners", tone: "grey", eyebrow: "Confirmed agreements", h: "Our Partners",
    d: "Chambers, associations, institutions, universities and corporate partners working with AZCHAM.",
    emptyText: "No confirmed partners are published yet. Signed organisations added by the AZCHAM secretariat will appear here.",
    link: ["Propose a partnership", "/contact?inquiry-type=Partnership", "contact-form"] },

  { t: "columns", h: "Partnership process", d: "Six steps from a first proposal to a working partnership.", link: ["Propose a partnership", "/contact?inquiry-type=Partnership", "contact-form"],
    items: [
      { title: "Proposal", text: "Write to us through the Contact page with your organisation, the areas you want to work on and what you expect from the cooperation." },
      { title: "Initial review", text: "We read the proposal and contact you to discuss it." },
      { title: "Due diligence", text: "We check the organisation and look for conflicts of interest." },
      { title: "Agreement", text: "We agree a framework, an MoU or a more detailed agreement, with concrete first activities." },
      { title: "Launch", text: "We announce the partnership and add it to this page." },
      { title: "Review", text: "We look at the results together and plan the next activities." },
    ] },

  { t: "table", tone: "grey", h: "Cooperation opportunities",
    head: s("Area|What a partner could do|What AZCHAM offers"),
    rows: [
      s("Trade missions|Host or send a delegation|Meetings programme in Hungary or Azerbaijan"),
      s("Member services|Offer services to AZCHAM members|Visibility to members in both countries"),
      s("Research|Write a study or briefing with us|Contacts and distribution to members"),
      s("Events|Co-host a forum in Budapest, Baku or online|Audience, organisation and promotion"),
      s("Our network|Host an AZCHAM contact point|Referrals, visibility and member contacts"),
    ] },


  { t: "accordion", h: "Partnership questions", faqPage: "partnerships",
    items: [
      ["Is there a fee to become a partner?", "Institutional partnerships are expected to have no fee. Terms for corporate partnership and sponsorship are to be announced."],
      ["Can an organisation outside Hungary and Azerbaijan become a partner?", "Yes. Chambers, associations and companies from other countries can propose cooperation if it helps business between Hungary and Azerbaijan."],
      ["How long does it take?", "It depends on the type of agreement. A simple MoU usually takes less time than a detailed programme."],
    ] },
];

export default function Partnerships() {
  return <PageLayout className="page--partnerships" nav="Partnerships" title="Partnerships" eyebrow="Cooperation" img="team"
    intro="Cooperation with chambers, associations, universities, institutions and companies in Hungary, Azerbaijan and other countries." blocks={blocks} />;
}
