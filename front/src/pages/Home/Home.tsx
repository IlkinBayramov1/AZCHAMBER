import PageLayout from "../../layouts/PageLayout/PageLayout";
import HomeHero from "../../components/HomeHero/HomeHero";
import { s, TBA } from "../../utils";
import type { Block } from "../../types";
import "./Home.css";

const blocks: Block[] = [
  { t: "marquee", items: s("Business Networking|Trade & Export|Investment Facilitation|Market Research|B2B Matchmaking|Trade Missions|Made in Azerbaijan|Middle Corridor|Business Academy|International Partnerships") },

  { t: "intro", eyebrow: "Who we are", h: "One platform connecting businesses, markets, investors and institutions",
    lead: "AZ Chamber is built on a simple conviction: companies grow faster when they are connected to the right partners, the right information and the right markets.",
    p: [
      "We bring together Azerbaijani companies, foreign businesses, investors, entrepreneurs and institutions in a single, trusted network. Members gain introductions to partners and buyers, practical support for trade and investment, and a voice in the issues that shape the business environment.",
      "Azerbaijan is our pilot market — a country at the crossroads of Europe and Asia, on the Caspian Sea and along the transport corridors that link China, Central Asia, the Caucasus, Türkiye and Europe. The platform is designed from day one to extend to further countries, so that every member can reach beyond a single market.",
    ],
    facts: [["Pilot market", "Azerbaijan"], ["Headquarters", "Baku"], ["Working languages", "English · Azerbaijani · Russian"], ["Model", "Association · Services · International B2B network"], ["Status", "Independent business association"]] },

  { t: "stats", tone: "navy", eyebrow: "The platform at a glance", h: "Built to serve every kind of business",
    items: [
      { value: 10, label: "Service categories", text: "From consulting and research to trade, investment and promotion." },
      { value: 5, label: "Membership categories", text: "Individual, SME, Corporate, International and Institutional." },
      { value: 14, label: "Sector profiles", text: "Energy, agriculture, logistics, ICT, tourism and more." },
      { value: 14, label: "Economic regions", text: "Covering the whole of Azerbaijan, not only Baku." },
    ] },

  { t: "cards", eyebrow: "What we do", h: "Core services", d: "Practical, hands-on support delivered by our team and by vetted, licensed partners — so you can focus on doing business.", cols: 4,
    items: [
      { icon: "network", title: "Business Networking", text: "Curated introductions, member meetings and matchmaking with relevant companies.", link: ["Learn more", "services", "service-directory"] },
      { icon: "ship", title: "Trade & Export Support", text: "Export readiness, partner search, trade documentation guidance and missions.", link: ["Learn more", "trade"] },
      { icon: "chart", title: "Investment Facilitation", text: "Opportunity identification, investor introductions and site visit coordination.", link: ["Learn more", "invest"] },
      { icon: "briefcase", title: "Business Consulting", text: "Market entry, strategy and expansion guidance from people who know the market.", link: ["Learn more", "services", "service-directory"] },
      { icon: "search", title: "Market Research", text: "Industry, competitor, demand and pricing research to support real decisions.", link: ["Learn more", "services", "service-directory"] },
      { icon: "calendar", title: "Events & Delegations", text: "Business forums, conferences, roundtables and incoming or outgoing delegations.", link: ["Learn more", "events"] },
      { icon: "scale", title: "Business Representation", text: "Industry committees that raise members' issues collectively and constructively.", link: ["Learn more", "about", "industry-committees"] },
      { icon: "globe", title: "International Partnerships", text: "Cooperation with chambers, associations and institutions in other countries.", link: ["Learn more", "partners"] },
    ] },

  { t: "feature", img: "port", eyebrow: "Why Azerbaijan", h: "A gateway between Europe and Asia",
    quote: "Azerbaijan sits where the East–West and North–South trade routes meet — on the Caspian Sea, between Europe, Central Asia, Russia, Iran and Türkiye.",
    text: "For companies looking at the Caucasus and Central Asia, Azerbaijan offers a strategic base: a deep-water port at Alat, rail links to Georgia and Türkiye, an established energy sector and a government programme to diversify the economy.",
    points: ["Port of Baku at Alat and the Alat Free Economic Zone", "Baku–Tbilisi–Kars railway linking the Caspian to Türkiye", "Middle Corridor and North–South Transport Corridor", "Established energy sector and growing renewables", "Industrial parks with dedicated incentive regimes", "Reconstruction and new investment in Karabakh"],
    link: ["Invest in Azerbaijan", "invest"] },

  { t: "tabs", tone: "ivory", eyebrow: "Find your path", h: "How AZ Chamber works for you", d: "Different members come to us with different goals. Choose yours.",
    items: [
      { label: "Azerbaijani companies", title: "Grow at home and abroad", img: "team", text: "Reach new customers and partners, prepare for export and make your company visible to international buyers and investors.", points: ["Introductions to buyers, distributors and partners", "Export readiness and market research", "Listing in the member directory and Made in Azerbaijan", "Participation in trade missions and forums"] },
      { label: "Foreign companies", title: "Enter the Azerbaijani market with confidence", img: "meeting", text: "Understand the local market, find reliable partners and get oriented on company setup, tax and regulation through vetted professional firms.", points: ["Market entry consultation and research", "Local partner, supplier and distributor search", "Referrals to licensed legal, tax and accounting firms", "Meetings programme and site visits in Baku and the regions"] },
      { label: "Investors", title: "Identify and assess opportunities", img: "skyline", text: "Access verified project information, sector knowledge and local partners, with no unsubstantiated promises about returns.", points: ["Sector briefings and opportunity identification", "Introductions to project owners and local partners", "Coordination of meetings and site visits", "Referral to independent advisers for due diligence"] },
      { label: "Startups & entrepreneurs", title: "Build your network and skills", img: "office", text: "Meet mentors, peers and potential customers, and develop the skills to grow a sustainable company.", points: ["Networking events and community", "Training through the AZ Chamber Academy", "Mentoring and expert sessions", "Visibility through member spotlights"] },
      { label: "Institutions", title: "Cooperate on shared goals", img: "conference", text: "Universities, associations, financial institutions and public bodies can work with us on programmes, forums and business dialogue.", points: ["Joint programmes and initiatives", "High-level business forums", "Research cooperation", "Institutional membership"] },
      { label: "International chambers", title: "Connect your members to Azerbaijan", img: "stage", text: "Chambers and business associations abroad can partner with AZ Chamber to open a channel between their members and the Azerbaijani market.", points: ["Reciprocal member services", "Joint business missions and forums", "Memorandums of understanding", "Future participation in the Country Network"] },
    ] },

  { t: "tiers", eyebrow: "Membership", h: "Choose the membership that fits your business", d: "Five categories designed around how different organisations use the network. Fees will be published after approval by the governing board.",
    items: [
      { name: "Individual", tag: "Professionals", for: "Entrepreneurs, consultants and business professionals.", points: ["Networking events", "Training and seminars", "Community participation", "Member newsletter"] },
      { name: "SME", tag: "Growth", for: "Small and medium-sized companies.", points: ["Company profile and directory listing", "B2B introductions", "Networking events", "SME development resources"] },
      { name: "Corporate", tag: "Most complete", featured: true, for: "Medium and large companies.", points: ["All SME benefits", "Industry committee seats", "Priority introductions", "Research access", "Corporate events"] },
      { name: "International", tag: "Market entry", for: "Foreign companies active in or entering Azerbaijan.", points: ["International networking", "Market entry support", "Local business introductions", "Country business information"] },
      { name: "Institutional", tag: "Strategic", for: "Associations, universities and financial institutions.", points: ["Institutional cooperation", "Joint initiatives", "High-level forums", "Representation opportunities"] },
    ] },

  { t: "explorer", tone: "grey", eyebrow: "Connectivity", h: "Azerbaijan's trade corridors", d: "Why logistics, manufacturing and trading companies look at Azerbaijan as a regional hub.",
    items: [
      { label: "Middle Corridor", tag: "East–West", title: "The Trans-Caspian International Transport Route", img: "ship", text: "The Middle Corridor connects China and Central Asia with Europe across the Caspian Sea, through Azerbaijan, Georgia and Türkiye — an alternative to northern and maritime routes.", points: ["Rail and ferry links across the Caspian", "Transit through the Port of Baku at Alat", "Onward rail via Georgia and Türkiye to Europe", "Growing interest from logistics and manufacturing companies"] },
      { label: "North–South Corridor", tag: "North–South", title: "International North–South Transport Corridor", img: "containers", text: "A multimodal route linking Russia and Northern Europe with Iran, the Gulf and South Asia, with Azerbaijan as a land link along the western shore of the Caspian.", points: ["Road and rail connection through Azerbaijan", "Access to Iranian ports and onward to South Asia", "Relevant for agricultural, industrial and consumer goods", "Complements the East–West route"] },
      { label: "Baku–Tbilisi–Kars", tag: "Rail", title: "Baku–Tbilisi–Kars railway", img: "industry", text: "A rail link connecting Azerbaijan to Türkiye through Georgia, forming a key land section of the Middle Corridor between the Caspian and the Turkish rail network.", points: ["Direct rail access from the Caspian to Türkiye", "Connection towards European markets", "Supports containerised and bulk cargo", "Integrated with the Port of Baku"] },
      { label: "Port of Baku", tag: "Maritime", title: "Baku International Sea Trade Port at Alat", img: "port", text: "The main Caspian port of Azerbaijan, located at Alat south of Baku, handling containers, general cargo and ferries, and adjacent to the Alat Free Economic Zone.", points: ["Caspian ferry and container connections", "Adjacent Alat Free Economic Zone", "Road and rail connected", "Gateway for transit cargo"] },
      { label: "Energy corridors", tag: "Energy", title: "Oil and gas export routes", img: "wind", text: "Azerbaijan exports oil and gas to international markets through pipeline systems including the Baku–Tbilisi–Ceyhan oil pipeline and the Southern Gas Corridor to Türkiye and Europe.", points: ["Baku–Tbilisi–Ceyhan oil pipeline", "Southern Gas Corridor to Europe", "Long-standing international energy partnerships", "Expanding renewable energy projects"] },
    ] },

  { t: "cards", eyebrow: "Economy", h: "Economic sectors", d: "Sector profiles bring together market information, companies, opportunities and committee work.", cols: 4,
    items: [
      { img: "wind", title: "Energy & Renewables", text: "Oil and gas, and a fast-growing renewables pipeline.", link: ["Explore", "sectors"] },
      { img: "agriculture", title: "Agriculture & Food", text: "Hazelnuts, pomegranates, tea, fruit and food processing.", link: ["Explore", "sectors"] },
      { img: "containers", title: "Logistics & Transport", text: "Ports, rail, corridors and warehousing.", link: ["Explore", "sectors"] },
      { img: "factory", title: "Manufacturing", text: "Chemicals, construction materials, textiles and more.", link: ["Explore", "sectors"] },
    ] },

  { t: "process", tone: "ivory", eyebrow: "Getting started", h: "How to join AZ Chamber", d: "A clear, transparent path from application to active membership.",
    items: [
      { title: "Apply online", text: "Complete the membership application with your company details, the category you are applying for and your goals. You can attach your registration document, company profile and logo." },
      { title: "Review", text: "Our membership team reviews your application, checks that it is complete and may contact you to understand your business and what you expect from membership." },
      { title: "Verification", text: "We verify the company's registration and key details. This protects the integrity of the network and the trust members place in each other." },
      { title: "Decision", text: "You receive a decision by email. If approved, you will be invited to sign the membership agreement setting out rights, obligations and the code of conduct." },
      { title: "Payment", text: "The membership fee is invoiced according to your category. Payment details are provided with the agreement." },
      { title: "Activation", text: "Your Member Portal account is activated, your company profile goes live in the directory and our team schedules a welcome call to plan your first introductions." },
    ] },

  { t: "filter", eyebrow: "Events", h: "Upcoming event programme", d: "Our event formats for the coming season. Dates and venues will be announced on this page and by newsletter.",
    cats: s("Forums|Networking|Training|Delegations"),
    items: [
      { cat: "Forums", title: "AZ Chamber Business Forum", text: "Flagship annual gathering of members, partners, investors and institutions on trade and investment in the region.", meta: `Baku · ${TBA}` },
      { cat: "Forums", title: "Investment Roundtable", text: "Closed-door discussion between investors, project owners and professional advisers.", meta: `Baku · ${TBA}` },
      { cat: "Networking", title: "Members' Networking Evening", text: "Informal meeting of members and guests with short company presentations.", meta: `Baku · ${TBA}` },
      { cat: "Networking", title: "B2B Matchmaking Day", text: "Pre-arranged one-to-one meetings between buyers, suppliers and distributors.", meta: TBA },
      { cat: "Training", title: "Export Readiness Workshop", text: "Practical workshop on preparing products, documents and pricing for export.", meta: `Online · ${TBA}` },
      { cat: "Delegations", title: "Outgoing Trade Mission", text: "Business delegation to a priority market with a programme of company meetings.", meta: `Destination ${TBA}` },
    ] },

  { t: "columns", tone: "navy", eyebrow: "Our model", h: "Four pillars, one ecosystem",
    items: [
      { title: "Business Community", text: "Membership, company directory, networking, committees, business connections and member-to-member benefits." },
      { title: "Business Services", text: "Consulting, trade support, market research, business matching, investment facilitation and business setup guidance." },
      { title: "International Network", text: "Country network, global partners, international delegations and cross-border trade and investment." },
      { title: "Knowledge & Development", text: "Business academy, research, publications, economic insights, events and business awards." },
    ] },

  { t: "split", eyebrow: "Insights", h: "Knowledge you can act on", img: "office",
    p: ["Our News & Insights section will publish chamber announcements, economic updates, market analysis and research reports on Azerbaijan and the region.", "Every figure we publish carries its source and date, and our guides are reviewed regularly so that members can rely on them."],
    points: ["Weekly business updates", "Monthly market insights", "Sector and country reports", "Regulatory and policy updates"], link: ["Go to Insights", "insights"] },

  { t: "accordion", tone: "ivory", eyebrow: "FAQ", h: "Frequently asked questions",
    items: [
      ["What is AZ Chamber?", "AZ Chamber is an independent business association and international business network launched in Azerbaijan. It combines a membership community, professional business services and a cross-border B2B network."],
      ["Is AZ Chamber a government body?", "No. AZ Chamber is an independent private business association. It does not replace public institutions such as the national Chamber of Commerce and Industry or AZPROMO, and seeks to cooperate with them."],
      ["Who can become a member?", "Individual professionals, SMEs, large companies, foreign companies and institutions such as associations and universities. Each category has its own benefits."],
      ["Can foreign companies join?", "Yes. International Membership is designed for foreign companies active in, or planning to enter, the Azerbaijani market."],
      ["Are services included in membership?", "Networking, directory listing and many events are included. Specialised services such as research or matchmaking programmes are quoted individually, often at member rates."],
      ["Will AZ Chamber operate in other countries?", "Yes. The platform is built for multiple countries. Azerbaijan is the pilot market; further countries will be added through the Country Network."],
    ] },

  { t: "form", eyebrow: "Stay informed", h: "Subscribe to business updates", d: "Receive news, insights, event invitations and opportunities by email.",
    fields: s("Full name|Email|Company|Interests"), options: { Interests: s("All updates|Trade & export|Investment|Events|Research & reports") }, cta: "Subscribe",
    aside: { title: "What you will receive", points: ["Weekly business updates", "Monthly market insights", "Event announcements", "New business opportunities", "Unsubscribe at any time"] } },
];

export default function Home() {
  return <PageLayout className="page--home" nav="Home" title="AZ Chamber" intro="" hero={<HomeHero />} blocks={blocks} />;
}
