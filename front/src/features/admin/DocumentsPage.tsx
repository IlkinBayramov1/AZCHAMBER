"use client";

import { useEffect, useMemo, useState } from "react";
import {
  createAdminDocument,
  deleteAdminDocument,
  getAdminDocuments,
  updateAdminDocument,
} from "../../api/admin.api";
import type { AdminDocumentItem } from "../../api/admin.api";

const ALL = "all";
const FOOTER_ONLY = "footer";
const CATEGORIES = ["Report", "Policy", "Governance"] as const;
const MAX_PDF_BYTES = 15 * 1024 * 1024;

function formatBytes(bytes: number) {
  if (!bytes || bytes <= 0) return "Template PDF";
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function buildDocumentFormData(fields: {
  title: string;
  category: string;
  sortOrder: number;
  published: boolean;
  showInFooter: boolean;
  file?: File | null;
}) {
  const fd = new FormData();
  fd.append("title", fields.title.trim());
  fd.append("category", fields.category);
  fd.append("sortOrder", String(fields.sortOrder));
  fd.append("published", String(fields.published));
  fd.append("showInFooter", String(fields.showInFooter));
  if (fields.file) {
    fd.append("file", fields.file);
  }
  return fd;
}

export default function DocumentsPage() {
  const [docs, setDocs] = useState<AdminDocumentItem[]>([]);
  const [filterCategory, setFilterCategory] = useState<string>(ALL);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<string>("Report");
  const [sortOrder, setSortOrder] = useState(1);
  const [published, setPublished] = useState(true);
  const [showInFooter, setShowInFooter] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [fileKey, setFileKey] = useState(0);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    getAdminDocuments()
      .then((res) => {
        setDocs(res.documents);
        const maxOrder = res.documents.reduce((m, d) => Math.max(m, d.sortOrder), 0);
        setSortOrder(maxOrder + 1);
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load documents."));
  }, []);

  const visible = useMemo(
    () =>
      docs
        .filter((d) => {
          if (filterCategory === ALL) return true;
          if (filterCategory === FOOTER_ONLY) return d.showInFooter;
          return d.category === filterCategory;
        })
        .sort((a, b) => a.sortOrder - b.sortOrder || a.createdAt.localeCompare(b.createdAt)),
    [docs, filterCategory]
  );

  const resetForm = (list = docs, nextCategory = filterCategory === ALL || filterCategory === FOOTER_ONLY ? "Report" : filterCategory) => {
    setEditingId(null);
    setTitle("");
    setCategory(nextCategory);
    const maxOrder = list.reduce((m, d) => Math.max(m, d.sortOrder), 0);
    setSortOrder(maxOrder + 1);
    setPublished(true);
    setShowInFooter(filterCategory === FOOTER_ONLY);
    setFile(null);
    setFileKey((k) => k + 1);
  };

  const startEdit = (item: AdminDocumentItem) => {
    setError("");
    setNotice("");
    setEditingId(item.id);
    setTitle(item.title);
    setCategory(item.category);
    setSortOrder(item.sortOrder);
    setPublished(item.published);
    setShowInFooter(item.showInFooter);
    setFile(null);
    setFileKey((k) => k + 1);
  };

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError("");
    const picked = e.target.files?.[0] ?? null;
    if (!picked) {
      setFile(null);
      return;
    }
    if (!picked.name.toLowerCase().endsWith(".pdf")) {
      setError("Only .pdf files are supported.");
      setFile(null);
      setFileKey((k) => k + 1);
      return;
    }
    if (picked.size > MAX_PDF_BYTES) {
      setError("PDF file exceeds the 15 MB limit.");
      setFile(null);
      setFileKey((k) => k + 1);
      return;
    }
    setFile(picked);
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setNotice("");

    if (!editingId && !file) {
      setError("Please select a PDF file to upload.");
      return;
    }

    setBusy(true);
    try {
      const fd = buildDocumentFormData({
        title,
        category,
        sortOrder: Number(sortOrder) || 0,
        published,
        showInFooter,
        file,
      });

      if (editingId) {
        const res = await updateAdminDocument(editingId, fd);
        const nextList = docs.map((d) => (d.id === editingId ? res.document : d));
        setDocs(nextList);
        setNotice(`"${res.document.title}" updated.`);
        resetForm(nextList, res.document.category);
      } else {
        const res = await createAdminDocument(fd);
        const nextList = [...docs, res.document];
        setDocs(nextList);
        setNotice(`"${res.document.title}" uploaded.`);
        resetForm(nextList, res.document.category);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save document.");
    } finally {
      setBusy(false);
    }
  };

  const updateMeta = async (item: AdminDocumentItem, patch: Partial<Pick<AdminDocumentItem, "published" | "sortOrder" | "showInFooter">>) => {
    setError("");
    try {
      const fd = buildDocumentFormData({
        title: item.title,
        category: item.category,
        sortOrder: patch.sortOrder ?? item.sortOrder,
        published: patch.published ?? item.published,
        showInFooter: patch.showInFooter ?? item.showInFooter,
      });
      const res = await updateAdminDocument(item.id, fd);
      setDocs((prev) => prev.map((d) => (d.id === item.id ? res.document : d)));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update document.");
    }
  };

  const onDelete = async (id: string) => {
    setError("");
    setNotice("");
    try {
      await deleteAdminDocument(id);
      const nextList = docs.filter((d) => d.id !== id);
      setDocs(nextList);
      if (editingId === id) resetForm(nextList);
      setNotice("Document deleted.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete document.");
    }
  };

  return (
    <div>
      <div className="dash-head">
        <h1>Reports &amp; Policies (/about &amp; Footer)</h1>
        <select
          aria-label="Filter by category"
          value={filterCategory}
          onChange={(e) => {
            const next = e.target.value;
            setFilterCategory(next);
            if (!editingId && next !== ALL && next !== FOOTER_ONLY) setCategory(next);
          }}
          style={{ padding: "0.5rem 0.75rem", border: "1px solid var(--color-border-strong)", borderRadius: "var(--radius)" }}
        >
          <option value={ALL}>All categories ({docs.length})</option>
          <option value={FOOTER_ONLY}>Shown in Footer ({docs.filter((d) => d.showInFooter).length})</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c} ({docs.filter((d) => d.category === c).length})
            </option>
          ))}
        </select>
      </div>

      {error && <p className="dash-error" style={{ marginBottom: "1rem" }}>{error}</p>}
      {notice && <p className="dash-ok" style={{ marginBottom: "1rem" }}>{notice}</p>}

      <div className="dash-card" style={{ marginBottom: "1.5rem" }}>
        <h2>{editingId ? "Edit Report / Policy Document" : "Upload New Report / Policy"}</h2>
        <form className="dash-form" onSubmit={onSubmit}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem" }}>
            <label className="field" style={{ flex: "2 1 240px" }}>
              <span>Document Title</span>
              <input
                className="input"
                required
                minLength={2}
                maxLength={200}
                placeholder="e.g. Annual Activity Report 2026"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </label>
            <label className="field" style={{ flex: "1 1 150px" }}>
              <span>Category</span>
              <select className="input" value={category} onChange={(e) => setCategory(e.target.value)}>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </label>
            <label className="field" style={{ flex: "0 1 110px" }}>
              <span>Order</span>
              <input
                className="input"
                type="number"
                min={0}
                value={sortOrder}
                onChange={(e) => setSortOrder(Number(e.target.value))}
              />
            </label>
          </div>

          <label className="field">
            <span>{editingId ? "Replace PDF File (optional)" : "PDF File"}</span>
            <input
              key={fileKey}
              type="file"
              className="input input--file"
              accept=".pdf,application/pdf"
              required={!editingId}
              onChange={onFileChange}
            />
            <span className="field__hint">
              Only PDF files up to 15 MB.{" "}
              {editingId ? "Leave empty to keep the current file and update metadata only." : ""}
            </span>
          </label>

          <label className="check">
            <input type="checkbox" checked={published} onChange={(e) => setPublished(e.target.checked)} />
            <span>Published (visible in Reports and policies on /about)</span>
          </label>

          <label className="check">
            <input type="checkbox" checked={showInFooter} onChange={(e) => setShowInFooter(e.target.checked)} />
            <span>Show in Footer (visible in bottom legal &amp; policy links)</span>
          </label>

          <div style={{ display: "flex", gap: "0.75rem" }}>
            <button type="submit" className="btn btn--primary btn--sm" disabled={busy}>
              {busy ? "Saving…" : editingId ? "Save Changes" : "Upload Document"}
            </button>
            {editingId && (
              <button type="button" className="btn btn--secondary btn--sm" onClick={() => resetForm()}>
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="dash-table-wrap">
        <table className="dash-table">
          <thead>
            <tr>
              <th>Category</th>
              <th>Order</th>
              <th>Document</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((d) => (
              <tr key={d.id}>
                <td><span className="dash-badge">{d.category}</span></td>
                <td style={{ whiteSpace: "nowrap" }}>
                  <strong>{d.sortOrder}</strong>{" "}
                  <button
                    type="button"
                    className="btn btn--secondary btn--sm"
                    onClick={() => updateMeta(d, { sortOrder: Math.max(0, d.sortOrder - 1) })}
                    title="Move up"
                  >
                    ↑
                  </button>{" "}
                  <button
                    type="button"
                    className="btn btn--secondary btn--sm"
                    onClick={() => updateMeta(d, { sortOrder: d.sortOrder + 1 })}
                    title="Move down"
                  >
                    ↓
                  </button>
                </td>
                <td>
                  <strong>{d.title}</strong>
                  <div style={{ marginTop: "0.25rem", fontSize: "0.85rem", color: "var(--color-text-muted)" }}>
                    {formatBytes(d.fileSizeBytes)} · {d.hasUploadedFile ? "Uploaded PDF" : "Default template"}{" "}
                    {d.downloadUrl && (
                      <>
                        ·{" "}
                        <a href={d.downloadUrl} download={d.fileName} target="_blank" rel="noopener noreferrer">
                          Download PDF
                        </a>
                      </>
                    )}
                  </div>
                </td>
                <td>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem" }}>
                    <button
                      type="button"
                      className="btn btn--secondary btn--sm"
                      onClick={() => updateMeta(d, { published: !d.published })}
                    >
                      {d.published ? "Published" : "Hidden"}
                    </button>
                    <button
                      type="button"
                      className={d.showInFooter ? "btn btn--primary btn--sm" : "btn btn--secondary btn--sm"}
                      onClick={() => updateMeta(d, { showInFooter: !d.showInFooter })}
                      title="Toggle visibility in site Footer legal bar"
                    >
                      {d.showInFooter ? "In Footer" : "About only"}
                    </button>
                  </div>
                </td>
                <td style={{ whiteSpace: "nowrap" }}>
                  <button type="button" className="btn btn--secondary btn--sm" onClick={() => startEdit(d)}>
                    Edit
                  </button>{" "}
                  <button type="button" className="btn btn--secondary btn--sm" onClick={() => onDelete(d.id)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {!visible.length && <tr><td colSpan={5}>No documents found for this category.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
