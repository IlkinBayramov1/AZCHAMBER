"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import { Briefcase, Building2, CalendarDays, ChartLine, FileSpreadsheet, FileText, FolderOpen, Handshake, HelpCircle, Images, Layers, Mail, MapPin, Newspaper } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "../../app/providers";
import "../../styles/dashboard.css";

const NAV_ITEMS = [
  { to: "/admin", label: "Overview", icon: ChartLine, exact: true },
  { to: "/admin/submissions", label: "Submissions", icon: FileText, exact: false },
  { to: "/admin/members", label: "Companies", icon: Building2, exact: false },
  { to: "/admin/member-activity", label: "Tenders & Deals", icon: FileSpreadsheet, exact: false },
  { to: "/admin/membership-plans", label: "Membership Plans", icon: Layers, exact: false },
  { to: "/admin/services", label: "Services", icon: Briefcase, exact: false },
  { to: "/admin/insights", label: "News & Insights", icon: Newspaper, exact: false },
  { to: "/admin/events", label: "Events", icon: CalendarDays, exact: false },
  { to: "/admin/gallery", label: "Gallery", icon: Images, exact: false },
  { to: "/admin/faqs", label: "FAQ", icon: HelpCircle, exact: false },
  { to: "/admin/documents", label: "Reports & Policies", icon: FolderOpen, exact: false },
  { to: "/admin/partners", label: "Partners", icon: Handshake, exact: false },
  { to: "/admin/contact", label: "Contact & Map", icon: MapPin, exact: false },
  { to: "/admin/newsletter", label: "Newsletter", icon: Mail, exact: false },
];

export default function AdminLayout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname() ?? "";
  const [mobileOpen, setMobileOpen] = useState(false);

  const onLogout = async () => {
    await logout();
    router.replace("/admin/login");
  };

  const closeNav = () => setMobileOpen(false);

  return (
    <div className="dash-shell">
      {mobileOpen && <div className="dash-backdrop" onClick={closeNav} aria-hidden="true" />}

      <aside className={`dash-side dash-side--admin ${mobileOpen ? "is-open" : ""}`}>
        <div className="dash-side__top">
          <Link href="/admin" className="dash-brand" onClick={closeNav}>
            <span className="dash-brand__crest dash-brand__crest--admin" aria-hidden="true">AZ</span>
            <div>
              <strong>AZCHAM</strong>
              <span>Secretariat Console</span>
            </div>
          </Link>
          <button type="button" className="dash-close" onClick={closeNav} aria-label="Close navigation">
            ✕
          </button>
        </div>

        <div className="dash-nav-label">Administration</div>
        <nav className="dash-nav" aria-label="Admin Console">
          {NAV_ITEMS.map((item) => {
            const IconComp = item.icon;
            const active = item.exact ? pathname === item.to : pathname.startsWith(item.to);
            return (
              <Link key={item.to} href={item.to} onClick={closeNav} className={active ? "is-active" : ""}>
                <IconComp size={18} strokeWidth={1.75} aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="dash-side__foot">
          <div className="dash-account">
            <span className="dash-account__badge dash-account__badge--admin">{user?.role ?? "ADMIN"}</span>
            <span className="dash-user" title={user?.email}>{user?.email}</span>
          </div>
          <Link href="/" className="dash-back-link">
            ← Return to Public Portal
          </Link>
          <button type="button" className="btn btn--outline-light btn--sm btn--block" onClick={onLogout}>
            Sign out
          </button>
        </div>
      </aside>

      <div className="dash-content">
        <header className="dash-topbar">
          <button type="button" className="dash-burger" onClick={() => setMobileOpen(true)} aria-label="Open navigation">
            ☰ Menu
          </button>
          <div className="dash-topbar__title">Secretariat Administration & Governance Console</div>
          <div className="dash-topbar__meta">{user?.role}</div>
        </header>

        <main className="dash-main">{children}</main>
      </div>
    </div>
  );
}
