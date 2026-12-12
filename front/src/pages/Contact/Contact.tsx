import PageLayout from "../../layouts/PageLayout/PageLayout";
import { s, TBA } from "../../utils";
import type { Block } from "../../types";
import "./Contact.css";

const blocks: Block[] = [
  { t: "cards", eyebrow: "How can we help?", h: "Choose your inquiry type", d: "Selecting the right inquiry type ensures your message reaches the right team.", cols: 4,
    items: [
      { icon: "mail", title: "General inquiry", text: "Questions about AZ Chamber and our activities." },
      { icon: "users", title: "Membership", text: "Categories, applications, renewal and benefits." },
      { icon: "briefcase", title: "Business services", text: "Consulting, research, matching and more." },
      { icon: "chart", title: "Investment", text: "Opportunities, sectors and investor support." },
      { icon: "ship", title: "Trade & export", text: "Import, export, missions and partner search." },
      { icon: "handshake", title: "Partnership", text: "Cooperation with chambers, institutions and companies." },
      { icon: "calendar", title: "Events & sponsorship", text: "Registration, speaking and sponsorship." },
      { icon: "doc", title: "Media", text: "Press inquiries, interviews and statements." },
    ] },

  { t: "form", tone: "grey", eyebrow: "Write to us", h: "Contact form",
    fields: s("Name|Company|Email|Phone|Country|Inquiry type|Message"),
    options: { "Inquiry type": s("General inquiry|Membership|Business services|Investment|Trade & export|Partnership|Events & sponsorship|Media") },
    cta: "Send message",
    aside: { title: "Our office", points: [`Address: ${TBA}`, `Phone: ${TBA}`, `Email: ${TBA}`, "Working hours: Monday–Friday", "Languages: English, Azerbaijani, Russian"] } },

  { t: "table", eyebrow: "Office", h: "Office details", head: s("Item|Detail"),
    rows: [["Address", `Baku, Azerbaijan — ${TBA}`], ["Telephone", TBA], ["Email", TBA], ["Working hours", "Monday–Friday, hours to be confirmed"], ["Social media", "LinkedIn · Facebook · Instagram · YouTube"]] },

  { t: "accordion", tone: "ivory", eyebrow: "FAQ", h: "Before you write",
    items: [
      ["How quickly will you reply?", "We aim to reply promptly on working days. Response times will be confirmed at launch."],
      ["Can I visit the office without an appointment?", "Please book an appointment in advance so the right person is available."],
      ["In which languages can I write?", "English, Azerbaijani or Russian."],
    ] },
];

export default function Contact() {
  return <PageLayout className="page--contact" nav="Contact" title="Contact" eyebrow="Get in touch" img="boulevard"
    intro="Speak to our team about membership, services, investment, trade or partnerships." blocks={blocks} />;
}
