"use client";

import { useEffect, useState } from "react";
import { getPortalDirectory } from "../../api/portal.api";

export default function MemberDirectory() {
  const [companies, setCompanies] = useState<Array<{ id: string; name: string; sector?: string | null; country: string; website?: string | null; membershipTier: string }>>([]);
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    getPortalDirectory()
      .then(res => setCompanies(res.companies))
      .catch(err => setError(err instanceof Error ? err.message : "Failed to load directory."));
  }, []);

  const filtered = companies.filter(c => `${c.name} ${c.sector ?? ""} ${c.country}`.toLowerCase().includes(query.toLowerCase()));

  return (
    <div>
      <div className="dash-head">
        <h1>Member Directory</h1>
        <input type="search" placeholder="Filter companies…" value={query} onChange={e => setQuery(e.target.value)} style={{ padding: "0.5rem 0.75rem", border: "1px solid var(--color-border-strong)", borderRadius: "var(--radius)" }} />
      </div>
      {error && <p className="dash-error">{error}</p>}
      <div className="dash-table-wrap">
        <table className="dash-table">
          <thead>
            <tr><th>Company</th><th>Sector</th><th>Country</th><th>Tier</th><th>Website</th></tr>
          </thead>
          <tbody>
            {filtered.map(c => (
              <tr key={c.id}>
                <td><strong>{c.name}</strong></td>
                <td>{c.sector || "—"}</td>
                <td>{c.country}</td>
                <td><span className="dash-badge">{c.membershipTier}</span></td>
                <td>{c.website ? <a href={c.website} target="_blank" rel="noreferrer">{c.website}</a> : "—"}</td>
              </tr>
            ))}
            {!filtered.length && <tr><td colSpan={5}>No verified companies found yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
