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
          <Link href="/admin/submissions">Review ({stats?.submissions ?? 0} total · {stats?.contactSubmissions ?? 0} contact) →</Link>
        </div>
        <div className="dash-card">
          <div className="dash-card__label">Contact &amp; Map Settings</div>
          <div className="dash-card__num">{stats?.newContactSubmissions ?? 0}</div>
          <Link href="/admin/contact">Manage /contact details &amp; Google Maps →</Link>
        </div>
        <div className="dash-card">
          <div className="dash-card__label">Registered Companies</div>
          <div className="dash-card__num">{stats?.companies ?? 0}</div>
          <Link href="/admin/members">Manage companies →</Link>
        </div>
        <div className="dash-card">
          <div className="dash-card__label">Membership Plans</div>
          <div className="dash-card__num">{stats?.membershipPlans ?? 0}</div>
          <Link href="/admin/membership-plans">Manage /membership categories →</Link>
        </div>
        <div className="dash-card">
          <div className="dash-card__label">Services Directory</div>
          <div className="dash-card__num">{stats?.services ?? 0}</div>
          <Link href="/admin/services">Manage /services directory →</Link>
        </div>
        <div className="dash-card">
          <div className="dash-card__label">News &amp; Insights</div>
          <div className="dash-card__num">{stats?.insights ?? 0}</div>
          <Link href="/admin/insights">Manage /insights articles →</Link>
        </div>
        <div className="dash-card">
          <div className="dash-card__label">Events</div>
          <div className="dash-card__num">{stats?.events ?? 0}</div>
          <Link href="/admin/events">Manage events →</Link>
        </div>
        <div className="dash-card">
          <div className="dash-card__label">Gallery Photos</div>
          <div className="dash-card__num">{stats?.gallery ?? 0}</div>
          <Link href="/admin/gallery">Manage /gallery photos →</Link>
        </div>
        <div className="dash-card">
          <div className="dash-card__label">FAQ Items</div>
          <div className="dash-card__num">{stats?.faqs ?? 0}</div>
          <Link href="/admin/faqs">Manage FAQs by page →</Link>
        </div>
        <div className="dash-card">
          <div className="dash-card__label">Reports & Policies</div>
          <div className="dash-card__num">{stats?.documents ?? 0}</div>
          <Link href="/admin/documents">Manage PDF documents →</Link>
        </div>
        <div className="dash-card">
          <div className="dash-card__label">Our Partners</div>
          <div className="dash-card__num">{stats?.partners ?? 0}</div>
          <Link href="/admin/partners">Manage confirmed partners →</Link>
        </div>
        <div className="dash-card">
          <div className="dash-card__label">Member Inquiries</div>
          <div className="dash-card__num">{stats?.newMemberInquiries ?? 0}</div>
          <Link href="/admin/submissions?category=MEMBER_INQUIRY">Review ({stats?.memberInquiries ?? 0} total) →</Link>
        </div>
        <div className="dash-card">
          <div className="dash-card__label">Member Tenders &amp; Deals</div>
          <div className="dash-card__num">{(stats?.openTenders ?? 0) + (stats?.offers ?? 0)}</div>
          <Link href="/admin/member-activity">Moderate ({stats?.tenders ?? 0} tenders · {stats?.offers ?? 0} deals) →</Link>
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
