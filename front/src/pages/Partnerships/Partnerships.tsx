import PageLayout from "../../layouts/PageLayout/PageLayout";
import { s } from "../../utils";
import type { Block } from "../../types";
import "./Partnerships.css";

const blocks: Block[] = [
  { t: "intro", eyebrow: "Partnerships", h: "Cooperation is at the heart of our model",
    lead: "AZ Chamber grows through partnerships — with chambers and associations abroad, institutions at home and companies that share our goals.",
    p: ["Partnerships allow us to open channels for members into other markets, deliver specialised services through qualified firms and run programmes that no single organisation could deliver alone.", "They are also the foundation of the future Country Network, through which AZ Chamber will expand into further countries."],
    facts: [["Partner types", "11 categories"], ["Instruments", "MoUs · Joint programmes · Missions"], ["Principle", "Only confirmed partners are shown"]] },

  { t: "cards", tone: "grey", eyebrow: "Who we work with", h: "Partner categories", cols: 4,
    items: [
      { icon: "globe", title: "International chambers", text: "Chambers of commerce in other countries." },
      { icon: "users", title: "Business associations", text: "Sector and national business associations." },
      { icon: "ship", title: "Trade organisations", text: "Trade promotion and export organisations." },
      { icon: "building", title: "Embassies", text: "Commercial sections of embassies." },
      { icon: "shield", title: "Government institutions", text: "Public bodies dealing with trade, investment and SMEs." },
      { icon: "book", title: "Universities", text: "Universities and business schools." },
      { icon: "chart", title: "Banks & financial institutions", text: "Banks, funds and development finance." },
      { icon: "briefcase", title: "Consulting firms", text: "Strategy, research and advisory firms." },
      { icon: "scale", title: "Law firms", text: "Licensed legal and tax advisers." },
      { icon: "truck", title: "Logistics companies", text: "Freight, forwarding and warehousing." },
      { icon: "cpu", title: "Technology companies", text: "Digital and technology partners." },
      { icon: "handshake", title: "Corporate partners", text: "Companies supporting our programmes." },
    ] },

  { t: "tabs", eyebrow: "Cooperation models", h: "International cooperation",
    items: [
      { label: "MoUs", title: "Memorandums of understanding", img: "meeting", text: "Formal frameworks for cooperation with chambers, associations and institutions, setting out shared objectives and activities.", points: ["Shared objectives", "Information exchange", "Reciprocal member services", "Joint activities"] },
      { label: "Bilateral agreements", title: "Bilateral cooperation agreements", img: "team", text: "Detailed agreements for specific programmes, such as reciprocal services or joint desks.", points: ["Defined programmes", "Responsibilities and resources", "Reporting", "Renewal terms"] },
      { label: "Joint forums", title: "Joint business forums", img: "stage", text: "Forums co-organised with partners to connect business communities of two or more countries.", points: ["Co-organised programme", "B2B meetings", "Shared promotion", "Joint reports"] },
      { label: "Business missions", title: "Cross-border business missions", img: "port", text: "Incoming and outgoing missions organised with partner chambers.", points: ["Mission planning", "Partner-side meetings", "Logistics coordination", "Follow-up"] },
      { label: "Research & exchange", title: "Joint research and exchange programmes", img: "office", text: "Joint research projects and exchange programmes for entrepreneurs and young professionals.", points: ["Joint research", "Exchange programmes", "Knowledge sharing", "Publications"] },
    ] },

  { t: "feature", img: "skyline", eyebrow: "Our principle", h: "Only confirmed partners",
    quote: "We display a partnership only when an agreement is in place — never before.",
    text: "Potential cooperation directions are described as such. Logos, names and agreement types of confirmed partners will appear on this page with the date of the agreement." },

  { t: "process", eyebrow: "How to partner", h: "Partnership process",
    items: [
      { title: "Proposal", text: "Submit the Become a Partner form with your organisation, proposed cooperation areas and expected benefits." },
      { title: "Initial review", text: "Our team reviews the proposal and contacts you to discuss objectives." },
      { title: "Due diligence", text: "We verify the organisation and check for conflicts of interest." },
      { title: "Agreement", text: "We agree a framework (MoU or agreement) with concrete activities." },
      { title: "Launch", text: "The partnership is announced and listed on this page." },
      { title: "Review", text: "We review results jointly and plan next activities." },
    ] },

  { t: "table", tone: "ivory", eyebrow: "Opportunities", h: "Cooperation opportunities",
    head: s("Area|What a partner could do|What AZ Chamber offers"),
    rows: [
      s("Trade missions|Host or send delegations|Programme design and B2B meetings in Azerbaijan"),
      s("Member services|Offer services to AZ Chamber members|Visibility and access to members"),
      s("Research|Co-author reports|Local data, network and distribution"),
      s("Events|Co-organise forums|Venue, audience and promotion"),
      s("Country Network|Represent AZ Chamber in another country|Platform, brand and services"),
    ] },

  { t: "form", eyebrow: "Apply", h: "Become a partner",
    fields: s("Organisation name|Country|Organisation type|Website|Contact person|Email|Areas of cooperation|Expected benefits|Partnership proposal"),
    options: { "Organisation type": s("Chamber of commerce|Business association|Trade organisation|Embassy|Government institution|University|Financial institution|Company|Other") },
    cta: "Submit proposal",
    aside: { title: "What makes a strong proposal", points: ["Clear shared objectives", "Concrete first activities", "Benefits for both memberships", "A named contact person"] } },

  { t: "accordion", tone: "grey", eyebrow: "FAQ", h: "Partnership questions",
    items: [
      ["Is there a fee to become a partner?", "Most institutional partnerships have no fee. Corporate partnership and sponsorship packages have defined terms."],
      ["Can a foreign chamber become a country partner?", "Yes. See the Country Network page for how organisations can represent AZ Chamber in other countries."],
      ["How long does it take?", "It depends on the type of agreement; simple MoUs can be concluded faster than detailed programmes."],
    ] },
];

export default function Partnerships() {
  return <PageLayout className="page--partnerships" nav="Partnerships" title="Partnerships" eyebrow="Cooperation" img="team"
    intro="Cooperation with chambers, associations, institutions and companies at home and abroad." blocks={blocks} />;
}
