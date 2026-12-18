"use client";

import { useEffect, useState } from "react";
import { getAdminSubmissions, provisionMemberFromSubmission, updateSubmissionStatus } from "../../api/admin.api";
import type { SubmissionItem } from "../../api/admin.api";
import { API_BASE_URL } from "../../api/client";

const STATUSES: SubmissionItem["status"][] = ["NEW", "IN_REVIEW", "APPROVED", "REJECTED"];

export default function SubmissionsPage() {
  const [items, setItems] = useState<SubmissionItem[]>([]);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    getAdminSubmissions()
      .then(res => setItems(res.submissions))
      .catch(err => setError(err instanceof Error ? err.message : "Failed to load submissions."));
  }, []);

  const changeStatus = async (id: string, status: SubmissionItem["status"]) => {
    setError("");
    try {
      const res = await updateSubmissionStatus(id, status);
      setItems(prev => prev.map(x => (x.id === id ? res.submission : x)));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update status.");
    }
  };

  const onProvision = async (id: string) => {
    setError("");
    setNotice("");
    try {
      const res = await provisionMemberFromSubmission(id);
      setItems(prev => prev.map(x => (x.id === id ? res.submission : x)));
      setNotice(`Created member account: ${res.user.email} · Temporary password: ${res.tempPassword}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create member account.");
    }
  };

  return (
    <div>
      <div className="dash-head"><h1>Form Submissions</h1></div>
      {error && <p className="dash-error">{error}</p>}
      {notice && <div className="dash-card" style={{ marginBottom: "1rem", borderColor: "var(--color-success)" }}><p className="dash-ok">{notice}</p></div>}
      <div className="dash-table-wrap">
        <table className="dash-table">
          <thead>
            <tr><th>Category</th><th>Details</th><th>Files</th><th>Status</th><th>Action</th><th>Date</th></tr>
          </thead>
          <tbody>
            {items.map(s => (
              <tr key={s.id}>
                <td><span className="dash-badge">{s.category}</span></td>
                <td>
                  {Object.entries(s.payload || {}).map(([k, v]) => (
                    <div key={k}><strong>{k}:</strong> {String(v)}</div>
                  ))}
                </td>
                <td>
                  {Array.isArray(s.filePaths) && s.filePaths.length > 0
                    ? s.filePaths.map(f => (
                        <div key={f}><a href={`${API_BASE_URL}/admin/submissions/files/${encodeURIComponent(f)}`} target="_blank" rel="noreferrer">{f}</a></div>
                      ))
                    : "—"}
                </td>
                <td>
                  <select value={s.status} onChange={e => changeStatus(s.id, e.target.value as SubmissionItem["status"])}>
                    {STATUSES.map(st => <option key={st} value={st}>{st}</option>)}
                  </select>
                </td>
                <td>
                  {s.category === "MEMBERSHIP" && s.status !== "APPROVED" ? (
                    <button type="button" className="btn btn--primary btn--sm" onClick={() => onProvision(s.id)}>
                      Approve & Create Account
                    </button>
                  ) : "—"}
                </td>
                <td>{new Date(s.createdAt).toLocaleDateString()}</td>
              </tr>
            ))}
            {!items.length && <tr><td colSpan={6}>No submissions yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
