import PageLayout from "../../layouts/PageLayout/PageLayout";
import { s } from "../../utils";
import type { Block } from "../../types";
import "./Services.css";

const blocks: Block[] = [
  { t: "intro", eyebrow: "Our services", h: "Practical support from first question to signed partnership",
    lead: "Our services are built for companies that need results: the right partner, reliable market information, a well-prepared market entry or a productive business visit.",
    p: [
      "We combine our own team with a network of vetted professional partners. Where a service requires a licence — legal registration, customs clearance, certification or visas — it is delivered only by duly authorised firms. We coordinate, so you have one point of contact.",
      "Each service follows a clear process: we understand your needs, provide a quotation, agree the scope and deliver, with follow-up after completion.",
    ],
    facts: [["Service categories", "10"], ["Delivery", "AZ Chamber team + licensed partners"], ["Pricing", "Quotation per request"], ["Member rates", "Available"]] },

  { t: "explorer", tone: "grey", eyebrow: "Directory", h: "Service directory", d: "Select a service to see what is included.",
    items: [
      { label: "Business Consulting", img: "meeting", title: "Business Consulting", text: "Guidance on business development and market questions, from people who know the local business environment.", points: ["Business development consultation", "Market entry consultation", "Business strategy guidance", "Company expansion guidance", "Business model assessment", "Local business environment orientation", "Business partner identification"] },
      { label: "Market Research & Intelligence", img: "office", title: "Market Research & Intelligence", text: "Research that supports decisions. Example: a Turkish company wants to sell in Azerbaijan — we research the market, competitors, potential distributors and entry options.", points: ["Market research", "Industry analysis", "Competitor analysis", "Market demand assessment", "Customer segment research", "Pricing research", "Country market reports", "Business opportunity reports"] },
      { label: "Business Matching & Networking", img: "team", title: "Business Matching & Networking", text: "Not just contact details: we select suitable companies, confirm their interest and organise the meetings.", points: ["B2B matchmaking", "Business partner search", "Supplier identification", "Distributor search", "Buyer identification", "One-to-one business meetings", "Corporate networking"] },
      { label: "Trade & Export Support", img: "port", title: "Trade & Export Support", text: "Support for companies that import or export, from readiness assessment to trade missions.", points: ["Export readiness assessment", "Export market research", "Import and export partner search", "Buyer and supplier matching", "Trade documentation guidance", "Customs procedure orientation", "Trade mission coordination"] },
      { label: "Investment Facilitation", img: "skyline", title: "Investment Facilitation", text: "Support for companies and individuals investing in Azerbaijan.", points: ["Investment opportunity identification", "Investment project presentation", "Local partner identification", "Investor introductions", "Investment meetings", "Sector-specific information", "Site visit coordination", "Investment delegation support"] },
      { label: "Business Setup & Market Entry", img: "boulevard", title: "Business Setup & Market Entry", text: "Orientation for foreign companies starting operations in Azerbaijan. AZ Chamber does not perform legal registration itself; we refer you to qualified legal, accounting and consulting partners.", points: ["Company establishment guidance", "Business registration information", "Legal and tax partner referrals", "Office and commercial property introductions", "Local supplier identification", "Market entry planning"] },
      { label: "Events & Delegation Services", img: "conference", title: "Events & Delegation Services", text: "Organisation of business programmes for companies and delegations.", points: ["Business forums", "Trade delegations", "Investment conferences", "Company visits", "Private B2B meetings", "Roundtables", "Business tours"] },
      { label: "Training & Education", img: "stage", title: "Training & Education", text: "Practical training for managers, exporters and entrepreneurs through the AZ Chamber Academy.", points: ["Business management workshops", "Export/import training", "International trade training", "Entrepreneurship programmes", "Leadership workshops", "Digital transformation", "Sustainability and ESG"] },
      { label: "Business Promotion & Visibility", img: "office", title: "Business Promotion & Visibility", text: "Help companies reach buyers, partners and investors through AZ Chamber's channels.", points: ["Company promotion", "Member spotlight", "Product promotion", "Sponsored articles", "Newsletter advertising", "Exhibition opportunities", "Social media promotion"] },
      { label: "Documentation & Trade Facilitation", img: "containers", title: "Documentation & Trade Facilitation", text: "Guidance on trade documents and coordination with authorised partners. Certificates such as Certificate of Origin are issued only where legally permitted, and this service will be activated accordingly.", points: ["Trade document guidance", "Certificate of Origin information and referral", "Commercial document review", "Translation coordination", "Notary and certification partner referrals", "Trade procedure guidance"] },
    ] },

  { t: "cards", eyebrow: "Who we serve", h: "Built for different needs", cols: 4,
    items: [
      { icon: "briefcase", title: "Local companies", text: "Growing at home, preparing for export and finding partners abroad." },
      { icon: "globe", title: "Foreign companies", text: "Entering Azerbaijan or using it as a regional base." },
      { icon: "chart", title: "Investors", text: "Assessing sectors, projects and local partners." },
      { icon: "building", title: "Institutions", text: "Running programmes, delegations and forums." },
    ] },

  { t: "feature", img: "ship", eyebrow: "Illustrative example", h: "How a service works in practice",
    quote: "A food producer from Türkiye wants to sell in Azerbaijan. Where should it start?",
    text: "We would research the market and competitors, prepare a shortlist of potential distributors, check their interest, arrange meetings in Baku and refer the company to licensed partners for customs and certification questions. This example is illustrative and does not describe a real client.",
    points: ["Market and competitor research", "Distributor shortlist", "Prepared B2B meetings", "Referrals for customs and certification", "Follow-up after the visit"] },

  { t: "process", eyebrow: "How it works", h: "How a service request works",
    items: [
      { title: "Request", text: "Submit the Request a Service form describing your company and what you are looking for." },
      { title: "Needs assessment", text: "A member of our team contacts you to clarify goals, scope and timeline." },
      { title: "Quotation", text: "You receive a written quotation describing deliverables, timeline and cost." },
      { title: "Agreement", text: "Once you accept, we confirm the scope and assign a responsible representative." },
      { title: "Delivery", text: "We deliver the service and keep you informed. Members can track progress in the portal." },
      { title: "Follow-up", text: "After completion we review results with you and agree next steps." },
    ] },

  { t: "table", tone: "ivory", eyebrow: "Delivery", h: "Who delivers what",
    head: s("Service|Typical deliverable|Delivered by"),
    rows: [
      s("Market research|Written report and briefing|AZ Chamber"), s("Business matching|Shortlist and organised meetings|AZ Chamber"),
      s("Investment facilitation|Meetings programme and site visits|AZ Chamber"), s("Company registration|Registered entity|Licensed legal partner"),
      s("Tax and accounting|Registration and reporting|Licensed accounting partner"), s("Customs clearance|Cleared goods|Licensed customs broker"),
      s("Certification|Certificates|Authorised certification bodies"), s("Business visa support|Invitations and procedures|Authorised service providers"),
    ] },

  { t: "list", eyebrow: "Every service page", h: "What each service page includes", items: s("About the service|Who it is for|Problem it solves|What is included|Process|Required information|Estimated timeline|Quotation|FAQ|Request this service") },

  { t: "accordion", tone: "grey", eyebrow: "FAQ", h: "Service questions",
    items: [
      ["Do I need to be a member to use services?", "No. Services are open to members and non-members; members benefit from member rates and priority."],
      ["How is pricing determined?", "Each request receives an individual quotation based on scope, complexity and timeline."],
      ["Does AZ Chamber register companies?", "No. We provide guidance and refer you to licensed legal and accounting partners who carry out registration."],
      ["Can you guarantee a partner or investor?", "No. We identify and introduce suitable counterparts; commercial outcomes depend on the parties."],
      ["Is my information confidential?", "Yes. Information shared with us is handled confidentially and in line with our Privacy Policy."],
    ] },

  { t: "form", eyebrow: "Get started", h: "Request a service",
    fields: s("Full name|Company|Email|Phone|Country|Service category|Target market|Partner or market sought|Description"),
    options: { "Service category": s("Business Consulting|Market Research & Intelligence|Business Matching & Networking|Trade & Export Support|Investment Facilitation|Business Setup & Market Entry|Events & Delegation Services|Training & Education|Business Promotion & Visibility|Documentation & Trade Facilitation") },
    cta: "Request this service",
    aside: { title: "What happens next", points: ["Your request reaches the right team", "We contact you to clarify needs", "You receive a quotation", "Work starts once you agree"] } },
];

export default function Services() {
  return <PageLayout className="page--services" nav="Services" title="Services" eyebrow="Business services" img="meeting"
    intro="Professional support for companies entering, growing in and trading with Azerbaijan." blocks={blocks} />;
}
