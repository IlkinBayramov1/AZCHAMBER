import PageLayout from "../../layouts/PageLayout/PageLayout";
import { s } from "../../utils";
import type { Block } from "../../types";
import "./CountryNetwork.css";

const blocks: Block[] = [
  { t: "intro", eyebrow: "Country network", h: "One platform, designed for many markets",
    lead: "AZ Chamber is built as a multi-country platform. Azerbaijan is the active pilot country; further countries will join as local partners and teams are established.",
    p: ["Each country will have its own members, services, events, companies and administrators, while all members share one international network, directory and opportunities board.", "Countries listed below as future markets are examples of expansion priorities. They are not operational branches or confirmed partners."],
    facts: [["Active country", "Azerbaijan (pilot)"], ["Architecture", "Multi-country, multilingual"], ["Future markets", "Not yet operational"]] },

  { t: "table", tone: "grey", eyebrow: "Status", h: "Global network",
    head: s("Country|Status|Notes"),
    rows: [
      ["Azerbaijan", "Active — pilot country", "Full platform"],
      ...s("Türkiye|Georgia|Kazakhstan|Uzbekistan|United Arab Emirates|Germany|United Kingdom").map(x => [x, "Future market", "Not yet operational"]),
    ] },

  { t: "columns", tone: "navy", eyebrow: "How it works", h: "Global and local, connected",
    items: [
      { title: "Global data", text: "Global membership, international partners, global events, international opportunities and cross-border connections." },
      { title: "Country data", text: "Local companies, memberships, services, events, investment projects and business guides." },
      { title: "Country selector", text: "Visitors choose a country to see its local information, services, events and companies." },
      { title: "Country admins", text: "Each country team manages only its own content, under common standards." },
    ] },

  { t: "cards", eyebrow: "Country pages", h: "What each country page will include", cols: 4,
    items: [
      { icon: "map", title: "Country overview", text: "Economy, market and business environment." },
      { icon: "building", title: "Local chamber", text: "Local team, office and governance." },
      { icon: "users", title: "Membership", text: "Local membership and benefits." },
      { icon: "briefcase", title: "Services", text: "Services delivered locally." },
      { icon: "chart", title: "Investment", text: "Local investment opportunities." },
      { icon: "calendar", title: "Events", text: "Local events and delegations." },
      { icon: "handshake", title: "Local partners", text: "Confirmed local partners." },
      { icon: "mail", title: "Contact", text: "Local representatives and contacts." },
    ] },

  { t: "explorer", tone: "ivory", eyebrow: "Representation", h: "Country representatives",
    items: [
      { label: "Country Director", title: "Country Director", text: "Leads AZ Chamber's operations in a country and represents it locally.", points: ["Local strategy", "Partnerships", "Team leadership", "Reporting to central management"] },
      { label: "Local Representative", title: "Local Representative", text: "First point of contact for local companies and partners.", points: ["Member relations", "Local outreach", "Event support"] },
      { label: "Local Management Team", title: "Local Management Team", text: "Delivers membership, services and events locally.", points: ["Membership", "Services", "Events", "Communications"] },
      { label: "Local Advisory Board", title: "Local Advisory Board", text: "Experienced local business leaders advising the country team.", points: ["Market insight", "Network", "Strategic advice"] },
    ] },

  { t: "process", eyebrow: "Join the network", h: "Becoming a country partner",
    items: [
      { title: "Application", text: "Submit the country partner application describing your organisation and proposed model." },
      { title: "Assessment", text: "We assess experience, local network, governance and fit." },
      { title: "Business plan", text: "Together we prepare a plan for membership, services and events in the country." },
      { title: "Agreement", text: "We sign a country partnership agreement setting out rights and standards." },
      { title: "Launch", text: "The country is activated on the platform and announced to the network." },
    ] },

  { t: "form", tone: "grey", eyebrow: "Apply", h: "Become a country partner",
    fields: s("Country|Organisation name|Existing chamber or association|Representative|Email|Business experience|Local network|Proposed cooperation model|Partnership proposal"),
    options: { "Existing chamber or association": s("Yes — chamber of commerce|Yes — business association|No — company or consultancy|Other") },
    cta: "Submit application",
    aside: { title: "We look for", points: ["Strong local business network", "Relevant experience", "Commitment to our standards", "Capacity to deliver services"] } },
];

export default function CountryNetwork() {
  return <PageLayout className="page--country-network" nav="Country Network" title="Country Network" eyebrow="International" img="hero3"
    intro="One platform, designed for many markets. Azerbaijan is the active pilot country." blocks={blocks} />;
}
