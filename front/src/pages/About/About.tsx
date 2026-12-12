import PageLayout from "../../layouts/PageLayout/PageLayout";
import { s } from "../../utils";
import type { Block } from "../../types";
import "./About.css";

const blocks: Block[] = [
  { t: "intro", eyebrow: "Who we are", h: "An independent business association with an international outlook",
    lead: "AZ Chamber was created to give companies in and around Azerbaijan a practical, trusted network — one that connects them to partners, markets, information and each other.",
    p: [
      "We unite Azerbaijani companies, foreign businesses, investors, entrepreneurs and institutions. Our work combines three roles that reinforce each other: a business association that represents its members, a services provider that solves concrete business problems, and an international B2B network that opens doors to new markets.",
      "AZ Chamber is an independent, private business association. It is not a state body and does not replace the national Chamber of Commerce and Industry, AZPROMO or other public institutions. We see these organisations as natural partners and aim to complement their work.",
      "Azerbaijan is our pilot market. The platform has been designed from the start so that further countries can join, each with its own local members, services and events, all connected through one international network.",
    ],
    facts: [["Founded as", "Independent business association"], ["Pilot market", "Azerbaijan"], ["Audience", "Companies · Investors · Institutions"], ["Languages", "EN · AZ · RU"]] },

  { t: "feature", img: "skyline", eyebrow: "Mission & vision", h: "Why we exist",
    quote: "To connect businesses, facilitate international trade, promote investment and support the development of a stronger business community.",
    text: "Our vision is to become a trusted international business network connecting companies, investors and institutions across multiple markets." },

  { t: "cards", eyebrow: "Our values", h: "The principles behind our work", d: "These values guide how we serve members, select partners and represent the business community.", cols: 4,
    items: [
      { icon: "shield", title: "Integrity", text: "We act honestly, avoid conflicts of interest and keep our commitments to members and partners." },
      { icon: "search", title: "Transparency", text: "Clear rules, published terms and sourced information. We never present unverified claims as fact." },
      { icon: "briefcase", title: "Professionalism", text: "Responsive, well-prepared and confidential — the standard members expect from a serious institution." },
      { icon: "spark", title: "Innovation", text: "A digital-first platform that makes networking, services and information easy to use." },
      { icon: "users", title: "Collaboration", text: "We work with members, institutions and other chambers rather than in competition with them." },
      { icon: "globe", title: "International Cooperation", text: "We build bridges between Azerbaijan and markets across Europe, Asia and the Middle East." },
      { icon: "leaf", title: "Sustainable Development", text: "We promote responsible business, ESG practices and long-term economic development in all regions." },
      { icon: "handshake", title: "Member First", text: "Every service, event and publication is judged by the value it creates for members." },
    ] },

  { t: "columns", tone: "navy", eyebrow: "Our model", h: "Three roles that reinforce each other",
    items: [
      { title: "Business Association", text: "Brings the business community together, represents members' interests through committees and contributes to dialogue on the business environment." },
      { title: "Business Services Provider", text: "Solves concrete problems: finding partners, researching markets, preparing for export, facilitating investment and organising business programmes." },
      { title: "International B2B Network", text: "Connects members to companies, investors and institutions in other countries, today through partners and in future through the Country Network." },
      { title: "Knowledge Platform", text: "Publishes guides, research and insights, and develops skills through the AZ Chamber Academy." },
    ] },

  { t: "tabs", eyebrow: "What we do", h: "Our areas of activity",
    items: [
      { label: "Advocacy", title: "Business advocacy", text: "Through our industry committees we collect members' views, prepare position papers and contribute constructively to dialogue on regulation and the business environment.", points: ["Industry committees and working groups", "Position papers and recommendations", "Member surveys on business conditions", "Dialogue with institutions"] },
      { label: "Trade", title: "Trade facilitation", text: "We help companies import and export by finding partners, explaining procedures and organising trade missions.", points: ["Partner and buyer search", "Trade documentation guidance", "Trade missions and exhibitions", "Opportunities board"] },
      { label: "Investment", title: "Investment promotion", text: "We help investors understand opportunities in Azerbaijan and connect them to project owners, local partners and professional advisers.", points: ["Sector briefings", "Project presentations", "Investor introductions", "Site visit coordination"] },
      { label: "Networking", title: "Business networking", text: "Our events, directory and introduction services help members build relationships that turn into business.", points: ["Member directory", "Curated introductions", "B2B matchmaking", "Networking events"] },
      { label: "Knowledge", title: "Knowledge sharing", text: "We publish guides, research and insights and run training through the AZ Chamber Academy.", points: ["Business and country guides", "Market and sector research", "Training and workshops", "Newsletter"] },
      { label: "Entrepreneurship", title: "Entrepreneurship development", text: "We support startups and SMEs with mentoring, training and access to the wider business community.", points: ["Mentoring", "SME resources", "Startup events", "Visibility for young companies"] },
    ] },

  { t: "explorer", tone: "grey", eyebrow: "Governance", h: "Leadership and governance", d: "AZ Chamber's governance follows its Charter. Names and biographies are published only once people are formally appointed.",
    items: [
      { label: "President / Chairman", title: "President / Chairman", text: "Represents AZ Chamber externally, chairs the Board of Directors and leads the organisation's strategic direction.", points: ["Chairs Board meetings", "Represents AZ Chamber at the highest level", "Oversees strategy", "Profile published upon appointment"] },
      { label: "Board of Directors", title: "Board of Directors", text: "The governing body responsible for strategy, budget, membership policy and oversight of management.", points: ["Approves strategy and budget", "Approves membership fees and categories", "Oversees the Executive Director", "Applies the conflict of interest policy"] },
      { label: "Executive Director", title: "Executive Director", text: "Leads day-to-day operations, the management team and the delivery of services to members.", points: ["Runs operations and services", "Leads the management team", "Reports to the Board", "Manages partnerships"] },
      { label: "Management Team", title: "Management Team", text: "Specialists responsible for membership, services, events, communications, finance and international relations.", points: ["Membership management", "Service delivery", "Events and communications", "Finance and administration"] },
      { label: "Advisory Board", title: "Advisory Board", text: "Experienced business leaders and experts who advise on strategy, sectors and international expansion.", points: ["Strategic advice", "Sector expertise", "International perspective", "Non-executive role"] },
      { label: "Regional Representatives", title: "Regional Representatives", text: "Representatives who connect AZ Chamber with businesses in Azerbaijan's regions beyond Baku.", points: ["Regional business outreach", "Local events", "Regional opportunities", "Feedback from regional members"] },
    ] },

  { t: "cards", eyebrow: "Industry committees", h: "Industry committees", d: "Committees bring members of a sector together to discuss common challenges, prepare joint positions and propose recommendations approved by AZ Chamber.", cols: 4,
    items: [
      { icon: "ship", title: "Trade & Export", text: "Export development, trade procedures and market access." },
      { icon: "chart", title: "Investment", text: "Investment climate and investor experience." },
      { icon: "building", title: "Finance & Banking", text: "Financing, payments and the banking sector." },
      { icon: "scale", title: "Legal & Tax", text: "Legal and tax matters affecting business." },
      { icon: "cpu", title: "Technology & Innovation", text: "Digital economy, ICT and innovation." },
      { icon: "leaf", title: "Agriculture & Food", text: "Agriculture, food production and processing." },
      { icon: "map", title: "Tourism & Hospitality", text: "Tourism, hotels and regional destinations." },
      { icon: "truck", title: "Logistics & Transport", text: "Corridors, ports, rail and warehousing." },
      { icon: "factory", title: "Construction & Real Estate", text: "Construction, materials and property." },
      { icon: "users", title: "SME Development", text: "Challenges and growth of small businesses." },
      { icon: "spark", title: "Sustainability & ESG", text: "Responsible business and sustainability." },
      { icon: "book", title: "Education & Workforce", text: "Skills, training and the labour market." },
    ] },

  { t: "process", tone: "ivory", eyebrow: "How committees work", h: "From member issue to recommendation",
    items: [
      { title: "Issue raised", text: "Members raise a challenge or opportunity affecting their sector — for example a procedure, a regulation or a market barrier." },
      { title: "Discussion", text: "The committee chair convenes members to discuss the issue, gather evidence and hear different views." },
      { title: "Joint position", text: "The committee prepares a joint position or recommendation, reflecting the views of its members." },
      { title: "Approval", text: "The position is reviewed and approved by AZ Chamber's governance before it is issued in the organisation's name." },
      { title: "Dialogue", text: "AZ Chamber shares the recommendation with relevant institutions and partners and reports back to members." },
    ] },

  { t: "table", eyebrow: "Ecosystem", h: "How we fit into the business ecosystem", d: "Azerbaijan already has established business institutions. AZ Chamber is designed to complement them, not duplicate them.",
    head: s("Organisation|Role|AZ Chamber's approach"),
    rows: [
      s("Chamber of Commerce and Industry of the Republic of Azerbaijan|National chamber, established in 1922|Potential cooperation; complementary services"),
      s("AZPROMO|State agency for export and investment promotion|Potential cooperation on trade and investment programmes"),
      s("AmCham Azerbaijan|American Chamber of Commerce in Azerbaijan|Potential cooperation with international business community"),
      s("KOBİA|SME Development Agency|Potential cooperation on SME and entrepreneurship support"),
    ],
    note: "These are potential cooperation directions. No agreement is implied unless announced on the Partnerships page." },

  { t: "list", eyebrow: "Accountability", h: "Reports and policies", items: s("Annual Activity Report|Financial Report|Membership Report|Business Environment Report|Strategic Development Report|Charter / Articles of Association|Code of Conduct|Conflict of Interest Policy|Privacy Policy|Complaints & Dispute Resolution Policy|Membership Fee Policy|Terms of Use"), note: "Documents will be published here as they are adopted and after each reporting period." },

  { t: "accordion", tone: "grey", eyebrow: "FAQ", h: "Frequently asked questions",
    items: [
      ["What is AZ Chamber?", "An independent business association and international business network launched in Azerbaijan, combining a membership community, business services and a cross-border B2B network."],
      ["Who can become a member?", "Individual professionals, SMEs, corporations, foreign companies and institutions."],
      ["How does membership work?", "You apply online; we review and verify the application; approved applicants sign a membership agreement, pay the fee and receive access to the Member Portal."],
      ["Are services paid?", "Some services are included in membership; specialised services are quoted individually."],
      ["Can foreign companies join?", "Yes, through International Membership."],
      ["Can my organisation become a partner?", "Yes. Chambers, associations, universities, embassies and companies can propose a partnership through the Partnerships page."],
    ] },
];

export default function About() {
  return <PageLayout className="page--about" nav="About Us" title="About AZ Chamber" eyebrow="About us" img="skyline"
    intro="A business association, a business services provider and an international B2B network — strengthening Azerbaijan's business community and its links to the world." blocks={blocks} />;
}
