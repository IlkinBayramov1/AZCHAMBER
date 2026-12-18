"use client";

import { useEffect, useState } from "react";
import { getAdminCompanies, updateAdminCompany } from "../../api/admin.api";
import type { AdminCompanyItem } from "../../api/admin.api";

export default function MembersPage() {
  const [companies, setCompanies] = useState<AdminCompanyItem[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    getAdminCompanies()
      .then(res => setCompanies(res.companies))
      .catch(err => setError(err instanceof Error ? err.message : "Failed to load companies."));
  }, []);

  const toggleVerify = async (c: AdminCompanyItem) => {
    try {
      const res = await updateAdminCompany(c.id, { verified: !c.verified });
      setCompanies(prev => prev.map(x => (x.id === c.id ? { ...x, verified: res.company.verified } : x)));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Update failed.");
    }
  };

  return (
    <div>
      <div className="dash-head"><h1>Companies & Members</h1></div>
      {error && <p className="dash-error">{error}</p>}
      <div className="dash-table-wrap">
        <table className="dash-table">
          <thead>
            <tr><th>Company</th><th>Owner Email</th><th>Sector</th><th>Tier</th><th>Verified</th><th>Action</th></tr>
          </thead>
          <tbody>
            {companies.map(c => (
              <tr key={c.id}>
                <td><strong>{c.name}</strong></td>
                <td>{c.user.email}</td>
                <td>{c.sector || "—"}</td>
                <td><span className="dash-badge">{c.membershipTier}</span></td>
                <td>{c.verified ? "Yes" : "No"}</td>
                <td>
                  <button type="button" className="btn btn--secondary btn--sm" onClick={() => toggleVerify(c)}>
                    {c.verified ? "Unverify" : "Verify"}
                  </button>
                </td>
              </tr>
            ))}
            {!companies.length && <tr><td colSpan={6}>No companies registered yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
