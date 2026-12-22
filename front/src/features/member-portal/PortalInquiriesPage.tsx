"use client";

import { useEffect, useState } from "react";
import { API_BASE_URL } from "../../api/client";
import {
  createPortalInquiry,
  getPortalInquiries,
  INQUIRY_CATEGORIES,
} from "../../api/portal.api";
import type { PortalInquiryItem } from "../../api/portal.api";

export default function PortalInquiriesPage() {
  const [inquiries, setInquiries] = useState<PortalInquiryItem[]>([]);
  const [category, setCategory] = useState<string>(INQUIRY_CATEGORIES[0]);
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [fileKey, setFileKey] = useState(0);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    getPortalInquiries()
      .then((res) => setInquiries(res.inquiries))
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load inquiries."));
  }, []);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setNotice("");

    if (files.length > 5) {
      setError("You can attach at most 5 files per inquiry.");
      return;
    }

    setBusy(true);
    try {
      const fd = new FormData();
      fd.append("category", category);
      fd.append("subject", subject.trim());
      fd.append("message", message.trim());
      for (const f of files) {
        fd.append("files", f);
      }

      const res = await createPortalInquiry(fd);
      setInquiries((prev) => [res.inquiry, ...prev]);
      setNotice("Your inquiry has been sent to the AZCHAM secretariat. Responses will appear below.");
      setSubject("");
      setMessage("");
      setFiles([]);
      setFileKey((k) => k + 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send inquiry.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <div className="dash-head">
        <div>
          <h1>Inquiry to AZCHAM Admin</h1>
          <p className="dash-card__label">
            Send direct questions, B2B introduction requests, or support tickets to the AZCHAM secretariat and track responses here.
          </p>
        </div>
      </div>

      {error && <p className="dash-error" style={{ marginBottom: "1rem" }}>{error}</p>}
      {notice && <p className="dash-ok" style={{ marginBottom: "1rem" }}>{notice}</p>}

      <div className="dash-card" style={{ marginBottom: "1.5rem", maxWidth: 820 }}>
        <h2 style={{ marginTop: 0 }}>New Secretariat Inquiry</h2>
        <form className="dash-form" onSubmit={onSubmit}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "1rem" }}>
            <label className="field">
              <span>Inquiry Topic</span>
              <select className="input" value={category} onChange={(e) => setCategory(e.target.value)}>
                {INQUIRY_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>Subject</span>
              <input
                className="input"
                required
                minLength={3}
                maxLength={200}
                placeholder="Brief summary of your request"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
              />
            </label>
          </div>

          <label className="field">
            <span>Message to AZCHAM Secretariat</span>
            <textarea
              className="input"
              rows={5}
              required
              minLength={10}
              maxLength={4000}
              placeholder="Write your question or request for AZCHAM..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
          </label>

          <label className="field">
            <span>Supporting Documents (optional, PDF/DOC/PNG/JPG, up to 5 files / 5 MB each)</span>
            <input
              key={fileKey}
              type="file"
              multiple
              accept=".pdf,.doc,.docx,.png,.jpg,.jpeg"
              onChange={(e) => setFiles(Array.from(e.target.files ?? []))}
            />
          </label>

          <button type="submit" className="btn btn--primary btn--sm" style={{ alignSelf: "flex-start" }} disabled={busy}>
            {busy ? "Sending…" : "Send Inquiry to Admin"}
          </button>
        </form>
      </div>

      <div className="dash-table-wrap">
        <table className="dash-table">
          <thead>
            <tr>
              <th>Date &amp; Status</th>
              <th>Inquiry</th>
              <th>AZCHAM Secretariat Response</th>
            </tr>
          </thead>
          <tbody>
            {inquiries.map((inq) => {
              const p = inq.payload ?? {};
              const inqSubject = typeof p.subject === "string" ? p.subject : "Member Inquiry";
              const inqCategory = typeof p.inquiryCategory === "string" ? p.inquiryCategory : "General";
              const inqMessage = typeof p.message === "string" ? p.message : "";
              return (
                <tr key={inq.id}>
                  <td style={{ whiteSpace: "nowrap" }}>
                    <span className="dash-badge">{inq.status}</span>
                    <div style={{ marginTop: "0.35rem", fontSize: "0.85rem", color: "var(--color-text-muted)" }}>
                      {new Date(inq.createdAt).toLocaleString()}
                    </div>
                  </td>
                  <td>
                    <div style={{ fontSize: "0.8rem", fontWeight: 700, textTransform: "uppercase", color: "var(--color-text-muted)" }}>
                      {inqCategory}
                    </div>
                    <strong style={{ display: "block", marginBottom: "0.3rem" }}>{inqSubject}</strong>
                    <div style={{ whiteSpace: "pre-line", fontSize: "0.9rem" }}>{inqMessage}</div>
                    {Array.isArray(inq.filePaths) && inq.filePaths.length > 0 && (
                      <div style={{ marginTop: "0.5rem", fontSize: "0.85rem" }}>
                        <strong>Attachments:</strong>{" "}
                        {inq.filePaths.map((f) => (
                          <span key={f} style={{ marginRight: "0.75rem" }}>
                            <a href={`${API_BASE_URL}/portal/inquiries/files/${encodeURIComponent(f)}`} target="_blank" rel="noreferrer">
                              {f}
                            </a>
                          </span>
                        ))}
                      </div>
                    )}
                  </td>
                  <td style={{ minWidth: 240 }}>
                    {inq.adminNote ? (
                      <div style={{ background: "var(--color-surface)", padding: "0.65rem 0.85rem", borderRadius: "var(--radius)", borderLeft: "3px solid var(--color-accent)" }}>
                        <div style={{ fontSize: "0.875rem", whiteSpace: "pre-line" }}>{inq.adminNote}</div>
                      </div>
                    ) : (
                      <span style={{ color: "var(--color-text-muted)", fontSize: "0.875rem" }}>
                        Awaiting secretariat review…
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
            {!inquiries.length && (
              <tr>
                <td colSpan={3}>You have not sent any inquiries yet.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
