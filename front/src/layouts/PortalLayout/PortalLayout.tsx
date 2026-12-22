"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import { Building2, CalendarDays, FileSpreadsheet, LayoutGrid, MessageSquarePlus, Newspaper, Settings, Tag, Users } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "../../app/providers";
import "../../styles/dashboard.css";

const NAV_ITEMS = [
  { to: "/portal", label: "Dashboard", icon: LayoutGrid, exact: true },
  { to: "/portal/company", label: "Company Profile", icon: Building2, exact: false },
  { to: "/portal/insights", label: "Publish News", icon: Newspaper, exact: false },
  { to: "/portal/tenders", label: "Tenders & RFPs", icon: FileSpreadsheet, exact: false },
  { to: "/portal/events", label: "Promote Events", icon: CalendarDays, exact: false },
  { to: "/portal/offers", label: "Member Deals", icon: Tag, exact: false },
  { to: "/portal/inquiries", label: "Inquiry to Admin", icon: MessageSquarePlus, exact: false },
  { to: "/portal/directory", label: "Member Directory", icon: Users, exact: false },
  { to: "/portal/settings", label: "Account Settings", icon: Settings, exact: false },
];

export default function PortalLayout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname() ?? "";
  const [mobileOpen, setMobileOpen] = useState(false);

  const onLogout = async () => {
    await logout();
    router.replace("/member-portal");
  };

  const closeNav = () => setMobileOpen(false);

  return (
    <div className="dash-shell">
      {mobileOpen && <div className="dash-backdrop" onClick={closeNav} aria-hidden="true" />}

      <aside className={`dash-side ${mobileOpen ? "is-open" : ""}`}>
        <div className="dash-side__top">
          <Link href="/" className="dash-brand" onClick={closeNav}>
            <span className="dash-brand__crest" aria-hidden="true">AZ</span>
            <div>
              <strong>AZCHAM</strong>
              <span>Member Portal</span>
            </div>
          </Link>
          <button type="button" className="dash-close" onClick={closeNav} aria-label="Close navigation">
            ✕
          </button>
        </div>

        <div className="dash-nav-label">Member Services</div>
        <nav className="dash-nav" aria-label="Member Portal">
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
            <span className="dash-account__badge">Verified Member</span>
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
          <div className="dash-topbar__title">AZCHAM member workspace</div>
          <div className="dash-topbar__meta">{user?.email}</div>
        </header>

        <main className="dash-main">{children}</main>
      </div>
    </div>
  );
}
