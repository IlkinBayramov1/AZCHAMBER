"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getAdminOverview } from "../../api/admin.api";
import type { AdminOverview } from "../../api/admin.api";

export default function AdminDashboard() {
  const [stats, setStats] = useState<AdminOverview | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getAdminOverview()
      .then(res => setStats(res.stats))
      .catch(err => setError(err instanceof Error ? err.message : "Failed to load overview."));
  }, []);

  return (
    <div>
      <div className="dash-head">
        <h1>Admin Overview</h1>
      </div>
      {error && <p className="dash-error">{error}</p>}
      <div className="dash-grid">
        <div className="dash-card">
          <div className="dash-card__label">New Submissions</div>
          <div className="dash-card__num">{stats?.newSubmissions ?? 0}</div>
          <Link href="/admin/submissions">Review ({stats?.submissions ?? 0} total) →</Link>
        </div>
        <div className="dash-card">
          <div className="dash-card__label">Registered Companies</div>
          <div className="dash-card__num">{stats?.companies ?? 0}</div>
          <Link href="/admin/members">Manage companies →</Link>
        </div>
        <div className="dash-card">
          <div className="dash-card__label">Events</div>
          <div className="dash-card__num">{stats?.events ?? 0}</div>
          <Link href="/admin/events">Manage events →</Link>
        </div>
        <div className="dash-card">
          <div className="dash-card__label">Newsletter Subscribers</div>
          <div className="dash-card__num">{stats?.subscribers ?? 0}</div>
          <Link href="/admin/newsletter">View list →</Link>
        </div>
      </div>
    </div>
  );
}
