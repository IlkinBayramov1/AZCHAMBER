"use client";

import { useEffect, useState } from "react";
import { getAdminNewsletter } from "../../api/admin.api";

export default function NewsletterPage() {
  const [rows, setRows] = useState<Array<{ id: string; email: string; interests?: string | null; createdAt: string }>>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    getAdminNewsletter()
      .then(res => setRows(res.subscribers))
      .catch(err => setError(err instanceof Error ? err.message : "Failed to load subscribers."));
  }, []);

  return (
    <div>
      <div className="dash-head"><h1>Newsletter Subscribers</h1></div>
      {error && <p className="dash-error">{error}</p>}
      <div className="dash-table-wrap">
        <table className="dash-table">
          <thead><tr><th>Email</th><th>Interests</th><th>Subscribed</th></tr></thead>
          <tbody>
            {rows.map(r => (
              <tr key={r.id}>
                <td>{r.email}</td>
                <td>{r.interests || "—"}</td>
                <td>{new Date(r.createdAt).toLocaleDateString()}</td>
              </tr>
            ))}
            {!rows.length && <tr><td colSpan={3}>No subscribers yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
