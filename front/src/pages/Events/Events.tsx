import { useEffect, useState } from "react";
import PageLayout from "../../layouts/PageLayout/PageLayout";
import { getPublicEvents } from "../../api/public.api";
import { s, TBA } from "../../utils";
import type { Block } from "../../types";
import "./Events.css";

const staticBlocks: Block[] = [
  { t: "intro", eyebrow: "Events", h: "Where the business community meets",
    lead: "Our events are designed to create business, not just conversation: every format has a clear purpose, a relevant audience and structured opportunities to meet.",
    p: ["AZ Chamber organises forums, conferences, networking evenings, workshops, webinars and delegations — on its own and with partners. Members receive priority invitations and member rates.", "The full calendar, with dates, venues, agendas and registration, will be published here and announced by newsletter."],
    facts: [["Formats", "9 event types"], ["Locations", "Baku, regions and online"], ["Registration", "Online"], ["Members", "Priority access & rates"]] },

  { t: "cards", tone: "grey", eyebrow: "Formats", h: "Event categories", cols: 3,
    items: [
      { img: "stage", title: "Business Forums", text: "Large gatherings on trade, investment and the business environment with leaders, experts and institutions." },
      { img: "team", title: "Networking Events", text: "Informal evenings where members and guests meet, with short company presentations." },
      { img: "conference", title: "Investment Conferences", text: "Sector-focused conferences presenting opportunities and connecting investors and project owners." },
      { icon: "building", title: "Trade Exhibitions", text: "Participation in exhibitions and fairs in Azerbaijan and abroad, including group stands." },
      { icon: "book", title: "Workshops", text: "Practical, hands-on sessions on export, management, digital transformation and ESG." },
      { icon: "cpu", title: "Webinars", text: "Online briefings on markets, regulation and sectors, open to international audiences." },
      { icon: "globe", title: "Delegations", text: "Incoming and outgoing business delegations with meeting programmes." },
      { icon: "users", title: "Roundtables", text: "Closed-door discussions on specific issues with a limited number of participants." },
      { icon: "shield", title: "Member-only Events", text: "Exclusive events for members, including briefings and committee meetings." },
    ] },

  { t: "split", eyebrow: "Flagship", h: "AZ Chamber Annual Business Forum", img: "conference",
    p: ["Our planned flagship event will bring together members, partners, investors and institutions to discuss trade, investment and regional cooperation.", "The programme will combine plenary sessions, sector panels, pre-arranged B2B meetings and an exhibition area for member companies."],
    points: ["Plenary and sector panels", "B2B matchmaking sessions", "Member exhibition area", "Business Awards ceremony", `Date and venue: ${TBA}`], link: ["Register interest", "events", "event-registration"] },

  { t: "filter", tone: "ivory", eyebrow: "Calendar", h: "Event calendar", d: "Filter by format. Dates will be added as events are confirmed.",
    cats: s("Forums|Networking|Conferences|Workshops|Webinars|Delegations"),
    items: [
      { cat: "Forums", title: "AZ Chamber Annual Business Forum", text: "Flagship forum on trade, investment and regional cooperation.", meta: `Baku · ${TBA}` },
      { cat: "Networking", title: "Members' Networking Evening", text: "Regular informal evening for members and guests.", meta: `Baku · ${TBA}` },
      { cat: "Networking", title: "International Business Breakfast", text: "Morning networking for foreign companies and their local partners.", meta: `Baku · ${TBA}` },
      { cat: "Conferences", title: "Investment Conference: Non-oil Sectors", text: "Opportunities in agriculture, tourism, manufacturing and ICT.", meta: `Baku · ${TBA}` },
      { cat: "Conferences", title: "Logistics & Corridors Conference", text: "The Middle Corridor and North–South routes for business.", meta: `Baku · ${TBA}` },
      { cat: "Workshops", title: "Export Readiness Workshop", text: "Preparing products, documents and pricing for export.", meta: `Baku · ${TBA}` },
      { cat: "Workshops", title: "ESG for SMEs", text: "Practical introduction to sustainability reporting and practice.", meta: `Baku · ${TBA}` },
      { cat: "Webinars", title: "Doing Business in Azerbaijan", text: "Online briefing for foreign companies.", meta: `Online · ${TBA}` },
      { cat: "Delegations", title: "Outgoing Trade Mission", text: "Delegation to a priority market with B2B meetings.", meta: TBA },
    ] },

  { t: "list", eyebrow: "Event pages", h: "What every event page includes", items: s("Title and description|Date and time|Venue or online link|Agenda|Speakers|Participating companies|Sponsorship opportunities|Registration form|Ticket or participation fee|Contact details") },

  { t: "cards", tone: "navy", eyebrow: "Sponsorship", h: "Sponsorship opportunities", d: "Companies can support AZ Chamber's events and programmes. Each package lists concrete benefits.", cols: 4,
    items: [
      { icon: "spark", title: "Annual Strategic Partner", text: "Year-round partnership across events and programmes.", points: ["Logo placement all year", "Speaking opportunities", "Premium visibility"] },
      { icon: "calendar", title: "Event Sponsor", text: "Sponsorship of a single event.", points: ["Logo on event materials", "Exhibition space", "Networking access"] },
      { icon: "chart", title: "Gold · Silver · Bronze", text: "Tiered packages for major events.", points: ["Brand promotion", "Delegate passes", "Media visibility"] },
      { icon: "book", title: "Media & Knowledge Partner", text: "Partnership for media outlets and research organisations.", points: ["Content collaboration", "Co-branded reports", "Media visibility"] },
    ] },

  { t: "process", eyebrow: "Registration", h: "From registration to follow-up",
    items: [
      { title: "Register", text: "Complete the online registration form for the event." },
      { title: "Confirmation", text: "You receive a confirmation email with event details and, where applicable, payment information." },
      { title: "Reminder", text: "Before the event we send a reminder with the agenda and practical information." },
      { title: "QR check-in", text: "At the venue, check in quickly with your personal QR code." },
      { title: "Feedback", text: "After the event you receive materials and a short feedback survey." },
    ] },

  { t: "form", tone: "grey", eyebrow: "Register", h: "Event registration",
    fields: s("Full name|Company|Job title|Email|Phone|Country|Event|Participation type|Accessibility or dietary information"),
    options: { Event: s("AZ Chamber Annual Business Forum|Members' Networking Evening|Investment Conference|Export Readiness Workshop|Doing Business in Azerbaijan webinar"), "Participation type": s("In person|Online|Speaker|Sponsor|Media") },
    cta: "Register",
    aside: { title: "Good to know", points: ["Members register with priority", "Confirmation sent by email", "QR code check-in", "Materials shared after the event"] } },

  { t: "accordion", eyebrow: "FAQ", h: "Event questions",
    items: [
      ["Are events open to non-members?", "Many events are open to non-members; some are members-only. Each event page states who can attend."],
      ["Are events free?", "Some events are free; others have a participation fee, with member rates."],
      ["Can my company speak or exhibit?", "Yes — through sponsorship packages or by applying as a speaker for relevant events."],
      ["Where are past events archived?", "Photos, outcomes, reports and press coverage of past events will be published on this page."],
    ] },
];

export default function Events() {
  const [blocks, setBlocks] = useState<Block[]>(staticBlocks);

  useEffect(() => {
    getPublicEvents()
      .then(res => {
        if (!res.events.length) return;
        const dynamicItems = res.events.map(ev => ({
          cat: ev.category,
          title: ev.title,
          text: ev.summary,
          meta: ev.location ? `${ev.location}${ev.eventDate ? ` · ${new Date(ev.eventDate).toLocaleDateString()}` : ""}` : TBA,
        }));
        setBlocks(
          staticBlocks.map(b =>
            b.t === "filter" ? { ...b, items: [...dynamicItems, ...b.items] } : b
          )
        );
      })
      .catch(() => undefined);
  }, []);

  return <PageLayout className="page--events" nav="Events" title="Events" eyebrow="Meet the network" img="stage"
    intro="Forums, conferences, networking and delegations that bring the business community together." blocks={blocks} />;
}
