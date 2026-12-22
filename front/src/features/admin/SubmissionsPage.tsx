"use client";

import { useEffect, useMemo, useState } from "react";
import {
  deleteAdminSubmission,
  getAdminSubmissions,
  provisionMemberFromSubmission,
  resendMemberSetupLink,
  updateSubmissionStatus,
} from "../../api/admin.api";
import type { SubmissionItem } from "../../api/admin.api";
import { API_BASE_URL } from "../../api/client";

const CATEGORIES = [
  { id: "ALL", label: "All Inquiries" },
  { id: "CONTACT", label: "Contact Form" },
  { id: "MEMBER_INQUIRY", label: "Member Inquiries" },
  { id: "MEMBERSHIP", label: "Membership" },
  { id: "SERVICE", label: "Services" },
  { id: "COUNTRY_PARTNER", label: "Partners" },
  { id: "GENERAL", label: "General" },
] as const;

const STATUSES: SubmissionItem["status"][] = ["NEW", "IN_REVIEW", "APPROVED", "REJECTED"];

function findEmail(payload: Record<string, unknown>): string | null {
  for (const [key, val] of Object.entries(payload || {})) {
    if (/email/i.test(key) && typeof val === "string" && val.includes("@")) {
      return val.trim();
    }
  }
  return null;
}

function getFileRolesMap(payload: Record<string, unknown>): Record<string, string> {
  const raw = payload?._fileRoles;
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const map: Record<string, string> = {};
  for (const [role, savedName] of Object.entries(raw as Record<string, unknown>)) {
    if (typeof savedName === "string") map[savedName] = role;
  }
  return map;
}

export default function SubmissionsPage() {
  const [items, setItems] = useState<SubmissionItem[]>([]);
  const [categoryFilter, setCategoryFilter] = useState<string>("ALL");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [query, setQuery] = useState("");
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [notice, setNotice] = useState<{ text: string; previewUrl?: string | null } | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const catParam = new URLSearchParams(window.location.search).get("category");
      if (catParam && CATEGORIES.some((c) => c.id === catParam.toUpperCase())) {
        setCategoryFilter(catParam.toUpperCase());
      }
    }
  }, []);

  useEffect(() => {
    getAdminSubmissions()
      .then((res) => {
        setItems(res.submissions);
        const notes: Record<string, string> = {};
        for (const s of res.submissions) {
          notes[s.id] = s.adminNote ?? "";
        }
        setNoteDrafts(notes);
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load submissions."));
  }, []);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((s) => {
      if (categoryFilter !== "ALL" && s.category !== categoryFilter) return false;
      if (statusFilter !== "ALL" && s.status !== statusFilter) return false;
      if (!q) return true;
      const hay = `${Object.entries(s.payload || {})
        .map(([k, v]) => `${k} ${v}`)
        .join(" ")} ${s.adminNote ?? ""}`.toLowerCase();
      return hay.includes(q);
    });
  }, [items, categoryFilter, statusFilter, query]);

  const changeStatus = async (item: SubmissionItem, status: SubmissionItem["status"]) => {
    setError("");
    setNotice(null);
    try {
      const res = await updateSubmissionStatus(item.id, status, noteDrafts[item.id] ?? item.adminNote ?? "");
      setItems((prev) => prev.map((x) => (x.id === item.id ? res.submission : x)));
      setNotice({ text: `Submission status updated to ${status}.` });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update status.");
    }
  };

  const saveNote = async (item: SubmissionItem) => {
    setError("");
    setNotice(null);
    try {
      const res = await updateSubmissionStatus(item.id, item.status, noteDrafts[item.id] ?? "");
      setItems((prev) => prev.map((x) => (x.id === item.id ? res.submission : x)));
      setNotice({ text: "Admin note saved." });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save note.");
    }
  };

  const onProvision = async (id: string) => {
    setError("");
    setNotice(null);
    try {
      const res = await provisionMemberFromSubmission(id);
      setItems((prev) => prev.map((x) => (x.id === id ? res.submission : x)));
      setNotice({ text: res.message, previewUrl: res.setupUrl });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to approve membership.");
    }
  };

  const onResendSetup = async (id: string) => {
    setError("");
    setNotice(null);
    try {
      const res = await resendMemberSetupLink(id);
      setNotice({ text: res.message, previewUrl: res.setupUrl });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to resend setup link.");
    }
  };

  const onDelete = async (id: string) => {
    setError("");
    setNotice(null);
    try {
      await deleteAdminSubmission(id);
      setItems((prev) => prev.filter((x) => x.id !== id));
      setNotice({ text: "Submission deleted." });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete submission.");
    }
  };

  return (
    <div>
      <div className="dash-head">
        <h1>Form &amp; Contact Submissions</h1>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem" }}>
          <input
            type="search"
            aria-label="Search submissions"
            placeholder="Search name, email, company or note…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{ padding: "0.5rem 0.75rem", border: "1px solid var(--color-border-strong)", borderRadius: "var(--radius)" }}
          />
          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            style={{ padding: "0.5rem 0.75rem", border: "1px solid var(--color-border-strong)", borderRadius: "var(--radius)" }}
          >
            <option value="ALL">All statuses ({items.length})</option>
            {STATUSES.map((st) => (
              <option key={st} value={st}>
                {st} ({items.filter((x) => x.status === st).length})
              </option>
            ))}
          </select>
        </div>
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", marginBottom: "1rem" }}>
        {CATEGORIES.map((c) => {
          const count = c.id === "ALL" ? items.length : items.filter((x) => x.category === c.id).length;
          const active = categoryFilter === c.id;
          return (
            <button
              key={c.id}
              type="button"
              className={active ? "btn btn--primary btn--sm" : "btn btn--secondary btn--sm"}
              onClick={() => setCategoryFilter(c.id)}
            >
              {c.label} ({count})
            </button>
          );
        })}
      </div>

      {error && <p className="dash-error" style={{ marginBottom: "1rem" }}>{error}</p>}
      {notice && (
        <div className="dash-card" style={{ marginBottom: "1rem", borderColor: "var(--color-success)" }}>
          <p className="dash-ok" style={{ margin: 0 }}>{notice.text}</p>
          {notice.previewUrl && (
            <p style={{ marginTop: "0.5rem", marginBottom: 0, fontSize: "0.875rem" }}>
              Password setup link (dev/local preview):{" "}
              <a href={notice.previewUrl} target="_blank" rel="noopener noreferrer">
                {notice.previewUrl}
              </a>
            </p>
          )}
        </div>
      )}

      <div className="dash-table-wrap">
        <table className="dash-table">
          <thead>
            <tr>
              <th>Category &amp; Date</th>
              <th>Inquiry Details</th>
              <th>Admin Note</th>
              <th>Status &amp; Actions</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((s) => {
              const replyEmail = findEmail(s.payload);
              const fileRoles = getFileRolesMap(s.payload);
              const dirty = (noteDrafts[s.id] ?? "") !== (s.adminNote ?? "");
              return (
                <tr key={s.id}>
                  <td style={{ whiteSpace: "nowrap" }}>
                    <span className="dash-badge">{s.category}</span>
                    <div style={{ marginTop: "0.35rem", fontSize: "0.85rem", color: "var(--color-text-muted)" }}>
                      {new Date(s.createdAt).toLocaleString()}
                    </div>
                  </td>
                  <td>
                    {Object.entries(s.payload || {})
                      .filter(([k]) => k !== "_fileRoles")
                      .map(([k, v]) => (
                        <div key={k} style={{ marginBottom: "0.2rem" }}>
                          <strong>{k}:</strong> {String(v)}
                        </div>
                      ))}
                    {Array.isArray(s.filePaths) && s.filePaths.length > 0 && (
                      <div style={{ marginTop: "0.4rem" }}>
                        <strong>Files:</strong>{" "}
                        {s.filePaths.map((f) => (
                          <div key={f}>
                            {fileRoles[f] ? <strong>{fileRoles[f]}: </strong> : null}
                            <a href={`${API_BASE_URL}/admin/submissions/files/${encodeURIComponent(f)}`} target="_blank" rel="noreferrer">
                              {f}
                            </a>
                          </div>
                        ))}
                      </div>
                    )}
                  </td>
                  <td style={{ minWidth: 220 }}>
                    <textarea
                      className="input"
                      rows={2}
                      maxLength={2000}
                      placeholder="Internal follow-up note…"
                      value={noteDrafts[s.id] ?? ""}
                      onChange={(e) => setNoteDrafts((prev) => ({ ...prev, [s.id]: e.target.value }))}
                      style={{ fontSize: "0.85rem" }}
                    />
                    {dirty && (
                      <button
                        type="button"
                        className="btn btn--secondary btn--sm"
                        style={{ marginTop: "0.35rem" }}
                        onClick={() => saveNote(s)}
                      >
                        Save Note
                      </button>
                    )}
                  </td>
                  <td style={{ whiteSpace: "nowrap" }}>
                    <div style={{ display: "grid", gap: "0.4rem" }}>
                      <select
                        value={s.status}
                        onChange={(e) => changeStatus(s, e.target.value as SubmissionItem["status"])}
                        style={{ padding: "0.35rem 0.5rem", borderRadius: "var(--radius)", border: "1px solid var(--color-border-strong)" }}
                      >
                        {STATUSES.map((st) => (
                          <option key={st} value={st}>{st}</option>
                        ))}
                      </select>
                      {replyEmail && (
                        <a
                          href={`mailto:${encodeURIComponent(replyEmail)}?subject=${encodeURIComponent("Re: Your inquiry to AZCHAM")}`}
                          className="btn btn--secondary btn--sm"
                          style={{ textAlign: "center" }}
                        >
                          Reply by Email
                        </a>
                      )}
                      {s.category === "MEMBERSHIP" && s.status !== "APPROVED" && (
                        <button type="button" className="btn btn--primary btn--sm" onClick={() => onProvision(s.id)}>
                          Approve &amp; Send Setup Link
                        </button>
                      )}
                      {s.category === "MEMBERSHIP" && s.status === "APPROVED" && (
                        <button type="button" className="btn btn--secondary btn--sm" onClick={() => onResendSetup(s.id)}>
                          Resend Setup Link
                        </button>
                      )}
                      <button type="button" className="btn btn--secondary btn--sm" onClick={() => onDelete(s.id)}>
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
            {!visible.length && <tr><td colSpan={4}>No matching submissions found.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
