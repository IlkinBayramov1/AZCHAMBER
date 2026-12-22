"use client";

import { useEffect, useMemo, useState } from "react";
import { createAdminFaq, deleteAdminFaq, getAdminFaqs, updateAdminFaq } from "../../api/admin.api";
import type { AdminFaqItem } from "../../api/admin.api";
import { FAQ_PAGES, FAQ_PAGE_LABEL } from "../../data/faqPages";

const ALL = "all";

export default function FaqsPage() {
  const [faqs, setFaqs] = useState<AdminFaqItem[]>([]);
  const [filterPage, setFilterPage] = useState<string>(ALL);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [pageKey, setPageKey] = useState<string>("home");
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [sortOrder, setSortOrder] = useState(1);
  const [published, setPublished] = useState(true);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    getAdminFaqs()
      .then((res) => setFaqs(res.faqs))
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load FAQs."));
  }, []);

  const visible = useMemo(
    () =>
      faqs
        .filter((f) => filterPage === ALL || f.pageKey === filterPage)
        .sort((a, b) => a.pageKey.localeCompare(b.pageKey) || a.sortOrder - b.sortOrder),
    [faqs, filterPage]
  );

  const resetForm = (nextPage = filterPage === ALL ? "home" : filterPage) => {
    setEditingId(null);
    setPageKey(nextPage);
    setQuestion("");
    setAnswer("");
    const maxOrder = faqs.filter((f) => f.pageKey === nextPage).reduce((m, f) => Math.max(m, f.sortOrder), 0);
    setSortOrder(maxOrder + 1);
    setPublished(true);
  };

  const startEdit = (item: AdminFaqItem) => {
    setError("");
    setNotice("");
    setEditingId(item.id);
    setPageKey(item.pageKey);
    setQuestion(item.question);
    setAnswer(item.answer);
    setSortOrder(item.sortOrder);
    setPublished(item.published);
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setNotice("");
    setBusy(true);
    try {
      const payload = { pageKey, question, answer, sortOrder: Number(sortOrder) || 0, published };
      if (editingId) {
        const res = await updateAdminFaq(editingId, payload);
        setFaqs((prev) => prev.map((x) => (x.id === editingId ? res.faq : x)));
        setNotice("FAQ item updated.");
      } else {
        const res = await createAdminFaq(payload);
        setFaqs((prev) => [...prev, res.faq]);
        setNotice(`FAQ added to "${FAQ_PAGE_LABEL[res.faq.pageKey] ?? res.faq.pageKey}".`);
      }
      resetForm(pageKey);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save FAQ.");
    } finally {
      setBusy(false);
    }
  };

  const togglePublished = async (item: AdminFaqItem) => {
    setError("");
    try {
      const res = await updateAdminFaq(item.id, {
        pageKey: item.pageKey,
        question: item.question,
        answer: item.answer,
        sortOrder: item.sortOrder,
        published: !item.published,
      });
      setFaqs((prev) => prev.map((x) => (x.id === item.id ? res.faq : x)));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update status.");
    }
  };

  const moveOrder = async (item: AdminFaqItem, delta: number) => {
    setError("");
    try {
      const res = await updateAdminFaq(item.id, {
        pageKey: item.pageKey,
        question: item.question,
        answer: item.answer,
        sortOrder: Math.max(0, item.sortOrder + delta),
        published: item.published,
      });
      setFaqs((prev) => prev.map((x) => (x.id === item.id ? res.faq : x)));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to reorder FAQ.");
    }
  };

  const onDelete = async (id: string) => {
    setError("");
    try {
      await deleteAdminFaq(id);
      setFaqs((prev) => prev.filter((x) => x.id !== id));
      if (editingId === id) resetForm();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete FAQ.");
    }
  };

  return (
    <div>
      <div className="dash-head">
        <h1>FAQ Management (By Page)</h1>
        <select
          aria-label="Filter by page"
          value={filterPage}
          onChange={(e) => {
            const next = e.target.value;
            setFilterPage(next);
            if (!editingId && next !== ALL) setPageKey(next);
          }}
          style={{ padding: "0.5rem 0.75rem", border: "1px solid var(--color-border-strong)", borderRadius: "var(--radius)" }}
        >
          <option value={ALL}>All pages ({faqs.length})</option>
          {FAQ_PAGES.map((p) => (
            <option key={p.key} value={p.key}>
              {p.label} ({faqs.filter((f) => f.pageKey === p.key).length})
            </option>
          ))}
        </select>
      </div>

      {error && <p className="dash-error" style={{ marginBottom: "1rem" }}>{error}</p>}
      {notice && <p className="dash-ok" style={{ marginBottom: "1rem" }}>{notice}</p>}

      <div className="dash-card" style={{ marginBottom: "1.5rem" }}>
        <h2>{editingId ? "Edit FAQ Item" : "Add New FAQ"}</h2>
        <form className="dash-form" onSubmit={onSubmit}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 140px", gap: "1rem" }}>
            <label className="field">
              <span>Page Category</span>
              <select className="input" value={pageKey} onChange={(e) => setPageKey(e.target.value)}>
                {FAQ_PAGES.map((p) => (
                  <option key={p.key} value={p.key}>{p.label}</option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>Order</span>
              <input className="input" type="number" min={0} value={sortOrder} onChange={(e) => setSortOrder(Number(e.target.value))} />
            </label>
          </div>
          <label className="field">
            <span>Question</span>
            <input className="input" required maxLength={500} value={question} onChange={(e) => setQuestion(e.target.value)} />
          </label>
          <label className="field">
            <span>Answer</span>
            <textarea className="input" rows={4} required maxLength={4000} value={answer} onChange={(e) => setAnswer(e.target.value)} />
          </label>
          <label className="check">
            <input type="checkbox" checked={published} onChange={(e) => setPublished(e.target.checked)} />
            <span>Published (visible on the website)</span>
          </label>
          <div style={{ display: "flex", gap: "0.75rem" }}>
            <button type="submit" className="btn btn--primary btn--sm" disabled={busy}>
              {busy ? "Saving…" : editingId ? "Save Changes" : "Add FAQ"}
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
              <th>Page</th>
              <th>Order</th>
              <th>Question & Answer</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((f) => (
              <tr key={f.id}>
                <td><span className="dash-badge">{FAQ_PAGE_LABEL[f.pageKey] ?? f.pageKey}</span></td>
                <td style={{ whiteSpace: "nowrap" }}>
                  <strong>{f.sortOrder}</strong>{" "}
                  <button type="button" className="btn btn--secondary btn--sm" onClick={() => moveOrder(f, -1)} title="Move up">↑</button>{" "}
                  <button type="button" className="btn btn--secondary btn--sm" onClick={() => moveOrder(f, 1)} title="Move down">↓</button>
                </td>
                <td>
                  <strong>{f.question}</strong>
                  <p style={{ margin: "0.35rem 0 0", color: "var(--color-text-muted)", fontSize: "0.88rem" }}>{f.answer}</p>
                </td>
                <td>
                  <button type="button" className="btn btn--secondary btn--sm" onClick={() => togglePublished(f)}>
                    {f.published ? "Published" : "Hidden"}
                  </button>
                </td>
                <td style={{ whiteSpace: "nowrap" }}>
                  <button type="button" className="btn btn--secondary btn--sm" onClick={() => startEdit(f)}>Edit</button>{" "}
                  <button type="button" className="btn btn--secondary btn--sm" onClick={() => onDelete(f.id)}>Delete</button>
                </td>
              </tr>
            ))}
            {!visible.length && <tr><td colSpan={5}>No FAQ items found for this page.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
