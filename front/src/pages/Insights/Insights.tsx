import PageLayout from "../../layouts/PageLayout/PageLayout";
import { s } from "../../utils";
import type { Block } from "../../types";
import "./Insights.css";

const blocks: Block[] = [
  { t: "intro", eyebrow: "News & insights", h: "Reliable information for business decisions",
    lead: "News & Insights is where AZ Chamber builds its credibility: timely news, careful analysis and research that members can rely on.",
    p: ["We publish chamber announcements, economic and trade news, expert articles, market insights and research reports on Azerbaijan and the wider region.", "Our editorial rule is simple: every figure carries its source and date, opinion is clearly labelled, and corrections are published openly."],
    facts: [["Frequency", "Weekly updates · Monthly insights"], ["Languages", "EN · AZ · RU"], ["Formats", "News · Analysis · Reports · Press"]] },

  { t: "tabs", tone: "grey", eyebrow: "Sections", h: "What we publish",
    items: [
      { label: "News", title: "News and announcements", img: "office", text: "Chamber announcements and news on the economy, trade, investment and policy relevant to business.", points: ["AZ Chamber announcements", "Business and economic news", "International trade news", "Investment news", "Policy and regulatory updates"] },
      { label: "Articles & insights", title: "Articles and insights", img: "meeting", text: "Analysis and opinion from experts, members and our team on markets, industries and business practice.", points: ["Expert opinion", "Business analysis", "Market trends", "Industry insights", "Entrepreneurship and international business"] },
      { label: "Research", title: "Research and publications", img: "skyline", text: "In-depth reports on markets, sectors, trade and investment, prepared with clear methodology and sources.", points: ["Azerbaijan Business Reports", "Market research reports", "Industry reports", "Export and import reports", "Investment reports", "Annual business reports"] },
      { label: "Press & media", title: "Press and media", img: "stage", text: "Official statements, press releases, media coverage and contacts for journalists.", points: ["Press releases", "Media coverage", "Official statements", "Media contact and resources"] },
    ] },

  { t: "filter", eyebrow: "Coming soon", h: "Planned editorial series", d: "Series we plan to publish after launch. Articles will appear here as they are released.",
    cats: s("News|Analysis|Research|Guides"),
    items: [
      { cat: "Guides", title: "Doing Business in Azerbaijan, explained", text: "A plain-language series on registration, tax, employment and customs.", meta: "Series · planned" },
      { cat: "Analysis", title: "The Middle Corridor for business", text: "What the East–West route means for logistics, trade and manufacturing.", meta: "Analysis · planned" },
      { cat: "Research", title: "Azerbaijan non-oil export review", text: "Sector-by-sector review of non-oil exports and target markets.", meta: "Report · planned" },
      { cat: "Analysis", title: "Regions in focus", text: "Economic profiles of Azerbaijan's regions and their opportunities.", meta: "Series · planned" },
      { cat: "News", title: "Monthly policy update", text: "Summary of regulatory and policy changes relevant to business.", meta: "Monthly · planned" },
      { cat: "Research", title: "Business confidence survey", text: "Members' assessment of business conditions and expectations.", meta: "Survey · planned" },
    ] },

  { t: "cards", tone: "ivory", eyebrow: "Research", h: "Planned research programme", cols: 3,
    items: [
      { icon: "doc", tag: "Annual", title: "Azerbaijan Business Report", text: "Overview of the business environment, key sectors and outlook." },
      { icon: "ship", tag: "Annual", title: "Trade & Export Report", text: "Trade flows, export performance and market opportunities." },
      { icon: "chart", tag: "Annual", title: "Investment Report", text: "Investment trends, sectors and the investor experience." },
      { icon: "leaf", tag: "Sector", title: "Agri-food sector study", text: "Production, processing, export markets and investment needs." },
      { icon: "truck", tag: "Sector", title: "Logistics sector study", text: "Corridors, infrastructure, services and opportunities." },
      { icon: "users", tag: "Survey", title: "Business Confidence Survey", text: "Regular survey of members on conditions and expectations." },
    ] },

  { t: "columns", tone: "navy", eyebrow: "Editorial standards", h: "How we publish",
    items: [
      { title: "Sourced", text: "Every statistic shows its source, period and date of last update." },
      { title: "Independent", text: "Analysis is independent; sponsored content is always clearly labelled." },
      { title: "Accurate", text: "Content is reviewed before publication, and corrections are published openly." },
      { title: "Useful", text: "We write for decision-makers: clear, concise and practical." },
    ] },

  { t: "form", eyebrow: "Newsletter", h: "Subscribe to the newsletter", d: "Choose the updates you want to receive.",
    fields: s("Full name|Email|Company|Country|Newsletter"),
    options: { Newsletter: s("Weekly business updates|Monthly market insights|Event announcements|Investment opportunities|All of the above") },
    cta: "Subscribe",
    aside: { title: "Media contact", points: ["Press inquiries via the Contact page", "Interview and speaker requests", "Logos and media resources", "Official statements"] } },
];

export default function Insights() {
  return <PageLayout className="page--insights" nav="Insights" title="News & Insights" eyebrow="Knowledge" img="office"
    intro="Chamber news, economic analysis and research on business in Azerbaijan and the region." blocks={blocks} />;
}
