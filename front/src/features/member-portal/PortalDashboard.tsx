"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "../../app/providers";
import { getPortalDashboard } from "../../api/portal.api";
import type { PortalStats } from "../../api/portal.api";
import type { CompanyInfo } from "../../api/auth.api";

export default function PortalDashboard() {
  const { user } = useAuth();
  const [company, setCompany] = useState<CompanyInfo | null>(null);
  const [stats, setStats] = useState<PortalStats | null>(null);

  useEffect(() => {
    getPortalDashboard()
      .then((res) => {
        setCompany(res.company);
        setStats(res.stats);
      })
      .catch(() => {});
  }, []);

  return (
    <div>
      <div className="dash-head">
        <div>
          <h1>Welcome{company?.name ? `, ${company.name}` : ""}</h1>
          <p className="dash-card__label">AZCHAM Member Portal · Manage news, sector tenders, events, deals and secretariat inquiries</p>
        </div>
        <span className="dash-badge">{company?.verified ? "Verified Member" : "Verification Pending"}</span>
      </div>

      <div className="dash-grid">
        <div className="dash-card">
          <div className="dash-card__label">Membership Tier</div>
          <div className="dash-card__num">{company?.membershipTier ?? "CORPORATE"}</div>
          <div className="dash-card__label">{user?.email}</div>
        </div>
        <div className="dash-card">
          <div className="dash-card__label">My Published News</div>
          <div className="dash-card__num">{stats?.myInsights ?? 0}</div>
          <Link href="/portal/insights" className="btn btn--secondary btn--sm" style={{ marginTop: "0.75rem" }}>
            Publish News
          </Link>
        </div>
        <div className="dash-card">
          <div className="dash-card__label">Open Network Tenders</div>
          <div className="dash-card__num">{stats?.openTenders ?? 0}</div>
          <Link href="/portal/tenders" className="btn btn--secondary btn--sm" style={{ marginTop: "0.75rem" }}>
            Tenders &amp; RFPs
          </Link>
        </div>
        <div className="dash-card">
          <div className="dash-card__label">My Promoted Events</div>
          <div className="dash-card__num">{stats?.myEvents ?? 0}</div>
          <Link href="/portal/events" className="btn btn--secondary btn--sm" style={{ marginTop: "0.75rem" }}>
            Promote Event
          </Link>
        </div>
        <div className="dash-card">
          <div className="dash-card__label">Exclusive Member Deals</div>
          <div className="dash-card__num">{stats?.activeOffers ?? 0}</div>
          <Link href="/portal/offers" className="btn btn--secondary btn--sm" style={{ marginTop: "0.75rem" }}>
            Explore Deals
          </Link>
        </div>
        <div className="dash-card">
          <div className="dash-card__label">My Admin Inquiries</div>
          <div className="dash-card__num">{stats?.myInquiries ?? 0}</div>
          <Link href="/portal/inquiries" className="btn btn--secondary btn--sm" style={{ marginTop: "0.75rem" }}>
            Contact Admin
          </Link>
        </div>
        <div className="dash-card">
          <div className="dash-card__label">Chamber Upcoming Events</div>
          <div className="dash-card__num">{stats?.upcomingEvents ?? "—"}</div>
          <Link href="/events" className="btn btn--secondary btn--sm" style={{ marginTop: "0.75rem" }}>
            View Calendar
          </Link>
        </div>
        <div className="dash-card">
          <div className="dash-card__label">Verified Members</div>
          <div className="dash-card__num">{stats?.verifiedMembers ?? "—"}</div>
          <Link href="/portal/directory" className="btn btn--secondary btn--sm" style={{ marginTop: "0.75rem" }}>
            Open Directory
          </Link>
        </div>
      </div>

      <div className="dash-card">
        <h2 style={{ marginTop: 0 }}>Company Profile Summary</h2>
        <p style={{ color: "var(--color-text-muted)" }}>
          {company?.description || "Add your company description, sector, and website so fellow AZCHAM members can connect and target relevant tenders to you."}
        </p>
        <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", alignItems: "center", marginBottom: "1rem", fontSize: "0.9rem" }}>
          <span className="dash-badge">{company?.sector || "Sector not set"}</span>
          <span className="dash-badge">{company?.country || "Hungary"}</span>
        </div>
        <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
          <Link href="/portal/company" className="btn btn--primary btn--sm">Edit Company Profile</Link>
          <Link href="/portal/tenders" className="btn btn--secondary btn--sm">Post Tender / RFP</Link>
          <Link href="/portal/offers" className="btn btn--secondary btn--sm">Share Member Discount</Link>
        </div>
      </div>
    </div>
  );
}
