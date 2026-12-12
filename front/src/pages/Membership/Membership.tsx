import PageLayout from "../../layouts/PageLayout/PageLayout";
import { s } from "../../utils";
import type { Block } from "../../types";
import "./Membership.css";

const blocks: Block[] = [
  { t: "intro", eyebrow: "Membership", h: "Membership that creates real business value",
    lead: "Membership gives your company access to a curated network, practical services and a voice in the business community — in Azerbaijan and beyond.",
    p: [
      "We designed membership around what companies actually need: introductions that lead to business, information they can trust, visibility with the right audience and support when they enter new markets.",
      "Every member is verified before joining. This keeps the network trustworthy: when you are introduced to another member, you know that company has been checked and has agreed to our code of conduct.",
    ],
    facts: [["Categories", "5"], ["Application", "Online"], ["Verification", "Every applicant"], ["Term", "Annual, renewable"], ["Fees", "Published after board approval"]] },

  { t: "cards", eyebrow: "Benefits", h: "Why become a member", d: "Five groups of benefits, each designed to produce measurable results.", cols: 3,
    items: [
      { icon: "network", title: "Networking & connections", text: "Meet the right people, not just more people.", points: ["Introductions to local and foreign companies", "B2B meetings and matchmaking", "Contact with potential clients and partners", "Members' networking events"] },
      { icon: "chart", title: "Business development", text: "Grow into new markets with support.", points: ["Access to new markets", "Export opportunities", "Business consultations", "Market intelligence"] },
      { icon: "spark", title: "Visibility & promotion", text: "Be seen by buyers, partners and investors.", points: ["Listing in the member directory", "Company profile on the website", "Social media features", "Presentation slots at events"] },
      { icon: "book", title: "Knowledge & resources", text: "Information you can rely on.", points: ["Expert briefings", "Seminars and training", "Reports and guides", "Legal and economic updates"] },
      { icon: "scale", title: "Representation", text: "A collective voice for your sector.", points: ["Industry committee participation", "Raising issues collectively", "Contributing to position papers", "Dialogue with institutions"] },
      { icon: "handshake", title: "Member-to-member offers", text: "Commercial benefits from other members.", points: ["Discounts from member companies", "Special rates from hotels and services", "Free initial consultations", "Exclusive partner offers"] },
    ] },

  { t: "tiers", tone: "ivory", eyebrow: "Categories", h: "Membership categories", d: "Hover or tap to compare. Legal membership types and voting rights are defined in AZ Chamber's Charter.",
    note: "Fees, limits and final package terms will be published after approval by the governing board.",
    items: [
      { name: "Individual", tag: "Professionals", for: "Entrepreneurs, consultants, specialists and business representatives.", points: ["Networking events", "Access to events", "Training and seminars", "Community participation", "Member newsletter"] },
      { name: "SME", tag: "Growth", for: "Small and medium-sized businesses.", points: ["Company profile", "Directory listing", "B2B introductions", "Networking events", "SME development resources"] },
      { name: "Corporate", tag: "Most complete", featured: true, for: "Medium and large companies.", points: ["All SME benefits", "Industry committee seats", "Priority business introductions", "Corporate events", "Research access"] },
      { name: "International", tag: "Market entry", for: "Foreign companies operating in or entering Azerbaijan.", points: ["International networking", "Market entry support", "Local business introductions", "Trade opportunities", "Country business information"] },
      { name: "Institutional", tag: "Strategic", for: "Associations, universities, financial institutions and other organisations.", points: ["Institutional cooperation", "Strategic partnerships", "Joint initiatives", "High-level business forums", "Representation opportunities"] },
    ] },

  { t: "table", eyebrow: "Compare", h: "Membership comparison",
    head: s("Benefit|Individual|SME|Corporate|International|Institutional"),
    rows: [
      s("Networking events|✓|✓|✓|✓|✓"), s("Member newsletter|✓|✓|✓|✓|✓"), s("Directory listing|—|✓|✓|✓|✓"),
      s("Company profile page|—|✓|✓|✓|✓"), s("B2B introductions|Limited|✓|Priority|✓|✓"), s("Industry committees|Limited|✓|✓|✓|✓"),
      s("Research access|Basic|✓|Full|✓|Full"), s("Company promotion|—|✓|✓|✓|✓"), s("Market entry support|—|—|✓|✓|—"),
      s("Corporate & high-level events|—|—|✓|✓|✓"), s("Joint initiatives|—|—|—|—|✓"),
    ] },

  { t: "explorer", tone: "grey", eyebrow: "In practice", h: "Member benefits in practice", d: "What membership looks like day to day.",
    items: [
      { label: "Member directory", title: "A searchable directory of verified companies", text: "Every member company has a profile with its activities, products, services and contacts. Members can search by industry, country, city, company size and business type.", points: ["Verified Member badge", "Searchable by industry, country and size", "Products and services listed", "Contact requests through the portal"] },
      { label: "Business introductions", title: "Introductions that are prepared, not random", text: "Tell us who you are looking for. Our team identifies suitable companies, checks their interest and arranges the introduction or meeting.", points: ["Brief on your target partner profile", "Shortlist of suitable companies", "Prepared, mutual introductions", "Follow-up on outcomes"] },
      { label: "Committees", title: "Shape your sector's agenda", text: "Members take part in industry committees, contributing to joint positions and recommendations.", points: ["12 proposed committees", "Annual work plans", "Position papers", "Dialogue with institutions"] },
      { label: "Events", title: "Priority access to events", text: "Members receive invitations to forums, networking evenings, workshops and delegations, with member rates where fees apply.", points: ["Members-only events", "Priority registration", "Member rates", "Speaking opportunities"] },
      { label: "Promotion", title: "Visibility with the right audience", text: "Members can be featured in member spotlights, the newsletter and on social media, and can present at events.", points: ["Member spotlight articles", "Newsletter features", "Social media promotion", "Event presentation slots"] },
      { label: "Member offers", title: "Member-to-member benefits", text: "Member companies can offer each other special terms — for example a discount from a law firm, a special rate from a hotel or a free initial consultation.", points: ["Discounts and special rates", "Offers published in the portal", "Adds commercial value to membership", "Open to all member companies"] },
    ] },

  { t: "process", eyebrow: "Application", h: "Application process", d: "Click through each step to see what happens.",
    items: [
      { title: "Application", text: "Submit the online form with company details, membership category and goals. You receive an automatic confirmation email." },
      { title: "Admin review", text: "Our membership team reviews the application for completeness and may contact you for clarification." },
      { title: "Verification", text: "We verify company registration and key details using the documents you provide." },
      { title: "Decision", text: "You are notified of approval or, where applicable, the reasons for rejection." },
      { title: "Agreement", text: "Approved applicants sign the membership agreement, including the code of conduct." },
      { title: "Payment", text: "The membership fee is invoiced according to category and paid by bank transfer or other available methods." },
      { title: "Activation", text: "Your Member Portal account is activated and your profile appears in the directory." },
    ] },

  { t: "list", tone: "ivory", eyebrow: "Documents", h: "What you will need", items: s("Company registration document|Company profile or presentation|Company logo (high resolution)|Contact person details|Company website and social links|Description of products and services"), note: "Individual members only need personal and professional details." },

  { t: "form", eyebrow: "Apply", h: "Membership application", d: "Complete the form below. Fields can be updated later in the Member Portal.",
    fields: s("Full name|Company name|Position|Email|Phone number|Country|Industry|Company website|Company size|Membership type|Business description|Reason for joining|Additional information|Registration document (upload)|Company profile (upload)|Logo (upload)"),
    options: { "Membership type": s("Individual|SME|Corporate|International|Strategic / Institutional"), "Company size": s("1–9 employees|10–49 employees|50–249 employees|250+ employees"), Industry: s("Energy|Agriculture & Food|Logistics|Manufacturing|ICT|Construction & Real Estate|Tourism|Finance|Healthcare|Education|Retail & FMCG|Professional services|Other") },
    cta: "Submit application",
    aside: { title: "After you apply", points: ["Confirmation email immediately", "Review and verification", "Decision by email", "Membership agreement", "Portal activation and welcome call"] } },

  { t: "columns", tone: "navy", eyebrow: "Renewal", h: "Membership renewal",
    items: [
      { title: "Annual term", text: "Membership runs for twelve months from activation." },
      { title: "Reminders", text: "You receive renewal reminders by email and in the portal before expiry." },
      { title: "Automatic or manual", text: "Choose automatic renewal or renew manually from the Billing section." },
      { title: "Upgrade any time", text: "Move to a higher category as your company grows." },
    ] },

  { t: "accordion", eyebrow: "FAQ", h: "Membership questions",
    items: [
      ["How long does approval take?", "The timeline will be confirmed at launch. We aim to review complete applications promptly and keep you informed at each step."],
      ["Can a foreign company join without a local entity?", "Yes. International Membership is open to foreign companies with or without a local presence."],
      ["Can several employees use one membership?", "Company memberships allow multiple company users in the Member Portal; the number depends on the category."],
      ["Can my application be rejected?", "Yes, for example if information cannot be verified or the applicant does not meet the code of conduct. You will be informed."],
      ["How are fees set?", "Fees are set by the governing board and published in the Membership Fee Policy."],
      ["Can I change category later?", "Yes. You can upgrade from the Billing section of the Member Portal."],
    ] },
];

export default function Membership() {
  return <PageLayout className="page--membership" nav="Membership" title="Membership" eyebrow="Join the network" img="team"
    intro="Join a verified business community built for growth, visibility and international reach." blocks={blocks} />;
}
