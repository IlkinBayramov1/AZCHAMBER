import { Navigate } from "react-router-dom";
import PageLayout from "../../layouts/PageLayout/PageLayout";
import { useAuth } from "../../app/providers";
import { s } from "../../utils";
import type { Block } from "../../types";
import "./MemberPortal.css";

const blocks: Block[] = [
  { t: "form", eyebrow: "Sign in", h: "Member login", d: "Sign-in becomes available in the Member Platform phase.",
    fields: s("Email|Password"), cta: "Sign in",
    aside: { title: "Not a member yet?", points: ["Apply online in minutes", "Verification of every member", "Access to directory and introductions", "Priority event access"] } },

  { t: "cards", tone: "grey", eyebrow: "Inside the portal", h: "What members manage", cols: 4,
    items: [
      { icon: "chart", title: "Dashboard", text: "Membership status and expiry, upcoming events, announcements, pending requests and recommended opportunities." },
      { icon: "building", title: "Company profile", text: "Logo, description, industry, products, services, address, contacts, social links and documents." },
      { icon: "network", title: "Business network", text: "Member directory, company search, connection and introduction requests, contacts." },
      { icon: "briefcase", title: "My services", text: "Service requests, status, assigned representative, communication history and documents." },
      { icon: "calendar", title: "My events", text: "Upcoming events, registrations, invitations, attendance history and materials." },
      { icon: "spark", title: "Member benefits", text: "Discounts, partner offers, exclusive opportunities and member-only resources." },
      { icon: "doc", title: "Billing & membership", text: "Plan, payment history, invoices, renewal, upgrades and billing details." },
      { icon: "shield", title: "Account settings", text: "Personal information, password, notifications, privacy and company users." },
    ] },

  { t: "process", eyebrow: "Onboarding", h: "Your first weeks as a member",
    items: [
      { title: "Activation", text: "You receive login details once your membership is activated." },
      { title: "Complete profile", text: "Add your logo, description, products and services so others can find you." },
      { title: "Welcome call", text: "A member of our team learns about your goals and plans first introductions." },
      { title: "First introductions", text: "We share recommended companies and arrange introductions." },
      { title: "Events", text: "You receive invitations to upcoming events matched to your interests." },
    ] },

  { t: "columns", tone: "navy", eyebrow: "Privacy", h: "Your data, your control",
    items: [
      { title: "Permission-based", text: "Personal contact details are visible only with your permission." },
      { title: "Company users", text: "Add colleagues and control what each user can do." },
      { title: "Notifications", text: "Choose which updates you receive and how." },
      { title: "Secure access", text: "Secure authentication protects your account." },
    ] },
];

export default function MemberPortal() {
  const { user } = useAuth();
  if (user) {
    return <Navigate to={user.role === "MEMBER" ? "/portal" : "/admin"} replace />;
  }
  return <PageLayout className="page--member-portal" nav="Member Portal" title="Member Portal" eyebrow="For members" img="office"
    intro="The secure area for approved members to manage their profile, network, services, events and billing." blocks={blocks} />;
}
