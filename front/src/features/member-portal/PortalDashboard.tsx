"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getPortalDashboard } from "../../api/portal.api";
import type { CompanyInfo } from "../../api/auth.api";

export default function PortalDashboard() {
  const [company, setCompany] = useState<CompanyInfo | null>(null);
  const [stats, setStats] = useState({ upcomingEvents: 0, verifiedMembers: 0 });
  const [error, setError] = useState("");

  useEffect(() => {
    getPortalDashboard()
      .then(res => {
        setCompany(res.company);
        setStats(res.stats);
      })
      .catch(err => setError(err instanceof Error ? err.message : "Failed to load dashboard."));
  }, []);

  return (
    <div>
      <div className="dash-head">
        <h1>Member Dashboard</h1>
        <Link href="/portal/company" className="btn btn--primary btn--sm">Edit Company Profile</Link>
      </div>
      {error && <p className="dash-error">{error}</p>}
      <div className="dash-grid">
        <div className="dash-card">
          <div className="dash-card__label">Membership Tier</div>
          <div className="dash-card__num">{company?.membershipTier ?? "SME"}</div>
          <span className="dash-badge">{company?.verified ? "Verified Member" : "Pending Verification"}</span>
        </div>
        <div className="dash-card">
          <div className="dash-card__label">Verified Directory Companies</div>
          <div className="dash-card__num">{stats.verifiedMembers}</div>
          <Link href="/portal/directory">Browse directory →</Link>
        </div>
        <div className="dash-card">
          <div className="dash-card__label">Published Events</div>
          <div className="dash-card__num">{stats.upcomingEvents}</div>
          <Link href="/events">View event programme →</Link>
        </div>
      </div>
      <div className="dash-card">
        <h2>{company ? company.name : "Complete your company profile"}</h2>
        <p style={{ color: "var(--color-text-muted)" }}>
          {company?.description || "Add your company description, sector and website so other verified members can discover and connect with you."}
        </p>
      </div>
    </div>
  );
}
