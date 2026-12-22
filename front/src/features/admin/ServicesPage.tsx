"use client";

import { useEffect, useMemo, useState } from "react";
import {
  createAdminService,
  deleteAdminService,
  getAdminServices,
  updateAdminService,
} from "../../api/admin.api";
import type { AdminServiceItem, UpsertServiceItemPayload } from "../../api/admin.api";

const DEFAULT_CTA_LABEL = "Request this service";
const DEFAULT_CTA_HREF = "/contact?inquiry-type=Business%20services#contact-form";

function toPayload(fields: {
  label: string;
  title?: string | null;
  tag?: string | null;
  description: string;
  points: string[];
  ctaLabel?: string | null;
  ctaHref?: string | null;
  sortOrder: number;
  published: boolean;
}): UpsertServiceItemPayload {
  return {
    label: fields.label.trim(),
    title: fields.title?.trim() || fields.label.trim(),
    tag: fields.tag?.trim() || undefined,
    description: fields.description.trim(),
    points: fields.points.map((p) => p.trim()).filter(Boolean),
    ctaLabel: fields.ctaLabel?.trim() || DEFAULT_CTA_LABEL,
    ctaHref: fields.ctaHref?.trim() || DEFAULT_CTA_HREF,
    sortOrder: fields.sortOrder,
    published: fields.published,
  };
}

export default function ServicesPage() {
  const [services, setServices] = useState<AdminServiceItem[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [label, setLabel] = useState("");
  const [title, setTitle] = useState("");
  const [tag, setTag] = useState("");
  const [description, setDescription] = useState("");
  const [pointsText, setPointsText] = useState("");
  const [ctaLabel, setCtaLabel] = useState(DEFAULT_CTA_LABEL);
  const [ctaHref, setCtaHref] = useState(DEFAULT_CTA_HREF);
  const [sortOrder, setSortOrder] = useState(1);
  const [published, setPublished] = useState(true);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    getAdminServices()
      .then((res) => {
        setServices(res.services);
        const maxOrder = res.services.reduce((m, s) => Math.max(m, s.sortOrder), 0);
        setSortOrder(maxOrder + 1);
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load services."));
  }, []);

  const ordered = useMemo(
    () => [...services].sort((a, b) => a.sortOrder - b.sortOrder || a.createdAt.localeCompare(b.createdAt)),
    [services]
  );

  const resetForm = (list = services) => {
    setEditingId(null);
    setLabel("");
    setTitle("");
    setTag("");
    setDescription("");
    setPointsText("");
    setCtaLabel(DEFAULT_CTA_LABEL);
    setCtaHref(DEFAULT_CTA_HREF);
    const maxOrder = list.reduce((m, s) => Math.max(m, s.sortOrder), 0);
    setSortOrder(maxOrder + 1);
    setPublished(true);
  };

  const startEdit = (item: AdminServiceItem) => {
    setError("");
    setNotice("");
    setEditingId(item.id);
    setLabel(item.label);
    setTitle(item.title);
    setTag(item.tag ?? "");
    setDescription(item.description);
    setPointsText(item.points.join("\n"));
    setCtaLabel(item.ctaLabel || DEFAULT_CTA_LABEL);
    setCtaHref(item.ctaHref || DEFAULT_CTA_HREF);
    setSortOrder(item.sortOrder);
    setPublished(item.published);
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setNotice("");

    const points = pointsText
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);

    setBusy(true);
    try {
      const payload = toPayload({
        label,
        title,
        tag,
        description,
        points,
        ctaLabel,
        ctaHref,
        sortOrder: Number(sortOrder) || 0,
        published,
      });

      if (editingId) {
        const res = await updateAdminService(editingId, payload);
        const nextList = services.map((s) => (s.id === editingId ? res.service : s));
        setServices(nextList);
        setNotice(`Service "${res.service.label}" updated.`);
        resetForm(nextList);
      } else {
        const res = await createAdminService(payload);
        const nextList = [...services, res.service];
        setServices(nextList);
        setNotice(`Service "${res.service.label}" added.`);
        resetForm(nextList);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save service.");
    } finally {
      setBusy(false);
    }
  };

  const updateMeta = async (
    item: AdminServiceItem,
    patch: Partial<Pick<AdminServiceItem, "published" | "sortOrder">>
  ) => {
    setError("");
    try {
      const payload = toPayload({
        ...item,
        sortOrder: patch.sortOrder ?? item.sortOrder,
        published: patch.published ?? item.published,
      });
      const res = await updateAdminService(item.id, payload);
      setServices((prev) => prev.map((s) => (s.id === item.id ? res.service : s)));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update service.");
    }
  };

  const onDelete = async (id: string) => {
    setError("");
    setNotice("");
    try {
      await deleteAdminService(id);
      const nextList = services.filter((s) => s.id !== id);
      setServices(nextList);
      if (editingId === id) resetForm(nextList);
      setNotice("Service deleted.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete service.");
    }
  };

  return (
    <div>
      <div className="dash-head">
        <h1>Service Directory (/services)</h1>
      </div>

      {error && <p className="dash-error" style={{ marginBottom: "1rem" }}>{error}</p>}
      {notice && <p className="dash-ok" style={{ marginBottom: "1rem" }}>{notice}</p>}

      <div className="dash-card" style={{ marginBottom: "1.5rem" }}>
        <h2>{editingId ? "Edit Service" : "Add New Service"}</h2>
        <form className="dash-form" onSubmit={onSubmit}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem" }}>
            <label className="field" style={{ flex: "1 1 220px" }}>
              <span>Sidebar Tab Label</span>
              <input
                className="input"
                required
                minLength={2}
                maxLength={120}
                placeholder="e.g. Market briefings"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
              />
            </label>
            <label className="field" style={{ flex: "1 1 240px" }}>
              <span>Panel Heading (optional, defaults to label)</span>
              <input
                className="input"
                maxLength={200}
                placeholder="e.g. Market briefings & entry research"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </label>
            <label className="field" style={{ flex: "1 1 150px" }}>
              <span>Badge Tag (optional)</span>
              <input
                className="input"
                maxLength={80}
                placeholder="e.g. Core / Referral"
                value={tag}
                onChange={(e) => setTag(e.target.value)}
              />
            </label>
            <label className="field" style={{ flex: "0 1 100px" }}>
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
            <span>Service Description</span>
            <textarea
              className="input"
              rows={3}
              required
              minLength={5}
              maxLength={2000}
              placeholder="Overview of what AZCHAM provides under this service."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </label>

          <label className="field">
            <span>Included Deliverables / Points (one per line)</span>
            <textarea
              className="input"
              rows={4}
              placeholder={"Country briefing on Azerbaijan or Hungary\nSector overview\nRules and permits checklist"}
              value={pointsText}
              onChange={(e) => setPointsText(e.target.value)}
            />
          </label>

          <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem" }}>
            <label className="field" style={{ flex: "1 1 220px" }}>
              <span>Button Label</span>
              <input
                className="input"
                maxLength={80}
                value={ctaLabel}
                onChange={(e) => setCtaLabel(e.target.value)}
              />
            </label>
            <label className="field" style={{ flex: "2 1 300px" }}>
              <span>Button Target URL</span>
              <input
                className="input"
                maxLength={255}
                value={ctaHref}
                onChange={(e) => setCtaHref(e.target.value)}
              />
            </label>
          </div>

          <label className="check">
            <input type="checkbox" checked={published} onChange={(e) => setPublished(e.target.checked)} />
            <span>Published (visible in Service directory on /services)</span>
          </label>

          <div style={{ display: "flex", gap: "0.75rem" }}>
            <button type="submit" className="btn btn--primary btn--sm" disabled={busy}>
              {busy ? "Saving…" : editingId ? "Save Changes" : "Add Service"}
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
              <th>Order</th>
              <th>Service &amp; Deliverables</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {ordered.map((s) => (
              <tr key={s.id}>
                <td style={{ whiteSpace: "nowrap" }}>
                  <strong>{s.sortOrder}</strong>{" "}
                  <button
                    type="button"
                    className="btn btn--secondary btn--sm"
                    onClick={() => updateMeta(s, { sortOrder: Math.max(0, s.sortOrder - 1) })}
                    title="Move up"
                  >
                    ↑
                  </button>{" "}
                  <button
                    type="button"
                    className="btn btn--secondary btn--sm"
                    onClick={() => updateMeta(s, { sortOrder: s.sortOrder + 1 })}
                    title="Move down"
                  >
                    ↓
                  </button>
                </td>
                <td>
                  <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "0.5rem" }}>
                    <strong>{s.label}</strong>
                    {s.title && s.title !== s.label && (
                      <span style={{ color: "var(--color-text-muted)", fontSize: "0.86rem" }}>({s.title})</span>
                    )}
                    {s.tag && <span className="dash-badge">{s.tag}</span>}
                  </div>
                  <p style={{ margin: "0.35rem 0 0", fontSize: "0.86rem", color: "var(--color-text-muted)" }}>
                    {s.description}
                  </p>
                  {s.points.length > 0 && (
                    <div style={{ marginTop: "0.25rem", fontSize: "0.82rem", color: "var(--color-text-muted)" }}>
                      {s.points.length} deliverables: {s.points.join(" · ")}
                    </div>
                  )}
                </td>
                <td>
                  <button
                    type="button"
                    className="btn btn--secondary btn--sm"
                    onClick={() => updateMeta(s, { published: !s.published })}
                  >
                    {s.published ? "Published" : "Hidden"}
                  </button>
                </td>
                <td style={{ whiteSpace: "nowrap" }}>
                  <button type="button" className="btn btn--secondary btn--sm" onClick={() => startEdit(s)}>
                    Edit
                  </button>{" "}
                  <button type="button" className="btn btn--secondary btn--sm" onClick={() => onDelete(s.id)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {!ordered.length && <tr><td colSpan={4}>No services configured yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
