"use client";

import { useEffect, useMemo, useState } from "react";
import {
  createAdminMembershipPlan,
  deleteAdminMembershipPlan,
  getAdminMembershipPlans,
  updateAdminMembershipPlan,
} from "../../api/admin.api";
import type { AdminMembershipPlanItem, UpsertMembershipPlanPayload } from "../../api/admin.api";

const ICONS = [
  { value: "users", label: "Users (Individual)" },
  { value: "briefcase", label: "Briefcase (SME)" },
  { value: "building", label: "Building (Corporate)" },
  { value: "globe", label: "Globe (International)" },
  { value: "handshake", label: "Handshake (Institutional)" },
  { value: "shield", label: "Shield" },
  { value: "network", label: "Network" },
  { value: "chart", label: "Chart" },
  { value: "book", label: "Book" },
  { value: "scale", label: "Scale" },
] as const;

function toPayload(fields: {
  name: string;
  tag: string;
  audience: string;
  benefits: string[];
  priceLabel?: string | null;
  iconName: string;
  featured: boolean;
  sortOrder: number;
  published: boolean;
}): UpsertMembershipPlanPayload {
  return {
    name: fields.name.trim(),
    tag: fields.tag.trim(),
    audience: fields.audience.trim(),
    benefits: fields.benefits.map((b) => b.trim()).filter(Boolean),
    priceLabel: fields.priceLabel?.trim() || undefined,
    iconName: fields.iconName,
    featured: fields.featured,
    sortOrder: fields.sortOrder,
    published: fields.published,
  };
}

export default function MembershipPlansPage() {
  const [plans, setPlans] = useState<AdminMembershipPlanItem[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [tag, setTag] = useState("");
  const [audience, setAudience] = useState("");
  const [benefitsText, setBenefitsText] = useState("");
  const [priceLabel, setPriceLabel] = useState("");
  const [iconName, setIconName] = useState("briefcase");
  const [featured, setFeatured] = useState(false);
  const [sortOrder, setSortOrder] = useState(1);
  const [published, setPublished] = useState(true);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    getAdminMembershipPlans()
      .then((res) => {
        setPlans(res.plans);
        const maxOrder = res.plans.reduce((m, p) => Math.max(m, p.sortOrder), 0);
        setSortOrder(maxOrder + 1);
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load membership plans."));
  }, []);

  const ordered = useMemo(
    () => [...plans].sort((a, b) => a.sortOrder - b.sortOrder || a.createdAt.localeCompare(b.createdAt)),
    [plans]
  );

  const resetForm = (list = plans) => {
    setEditingId(null);
    setName("");
    setTag("");
    setAudience("");
    setBenefitsText("");
    setPriceLabel("");
    setIconName("briefcase");
    setFeatured(false);
    const maxOrder = list.reduce((m, p) => Math.max(m, p.sortOrder), 0);
    setSortOrder(maxOrder + 1);
    setPublished(true);
  };

  const startEdit = (item: AdminMembershipPlanItem) => {
    setError("");
    setNotice("");
    setEditingId(item.id);
    setName(item.name);
    setTag(item.tag);
    setAudience(item.audience);
    setBenefitsText(item.benefits.join("\n"));
    setPriceLabel(item.priceLabel ?? "");
    setIconName(item.iconName || "briefcase");
    setFeatured(item.featured);
    setSortOrder(item.sortOrder);
    setPublished(item.published);
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setNotice("");

    const benefits = benefitsText
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);

    if (!benefits.length) {
      setError("Please add at least one benefit line.");
      return;
    }

    setBusy(true);
    try {
      const payload = toPayload({
        name,
        tag,
        audience,
        benefits,
        priceLabel,
        iconName,
        featured,
        sortOrder: Number(sortOrder) || 0,
        published,
      });

      if (editingId) {
        const res = await updateAdminMembershipPlan(editingId, payload);
        const nextList = plans.map((p) => (p.id === editingId ? res.plan : p));
        setPlans(nextList);
        setNotice(`Plan "${res.plan.name}" updated.`);
        resetForm(nextList);
      } else {
        const res = await createAdminMembershipPlan(payload);
        const nextList = [...plans, res.plan];
        setPlans(nextList);
        setNotice(`Plan "${res.plan.name}" created.`);
        resetForm(nextList);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save membership plan.");
    } finally {
      setBusy(false);
    }
  };

  const updateMeta = async (
    item: AdminMembershipPlanItem,
    patch: Partial<Pick<AdminMembershipPlanItem, "published" | "sortOrder" | "featured">>
  ) => {
    setError("");
    try {
      const payload = toPayload({
        ...item,
        sortOrder: patch.sortOrder ?? item.sortOrder,
        published: patch.published ?? item.published,
        featured: patch.featured ?? item.featured,
      });
      const res = await updateAdminMembershipPlan(item.id, payload);
      setPlans((prev) => prev.map((p) => (p.id === item.id ? res.plan : p)));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update plan.");
    }
  };

  const onDelete = async (id: string) => {
    setError("");
    setNotice("");
    try {
      await deleteAdminMembershipPlan(id);
      const nextList = plans.filter((p) => p.id !== id);
      setPlans(nextList);
      if (editingId === id) resetForm(nextList);
      setNotice("Membership plan removed.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete membership plan.");
    }
  };

  return (
    <div>
      <div className="dash-head">
        <h1>Membership Plans (/membership)</h1>
      </div>

      {error && <p className="dash-error" style={{ marginBottom: "1rem" }}>{error}</p>}
      {notice && <p className="dash-ok" style={{ marginBottom: "1rem" }}>{notice}</p>}

      <div className="dash-card" style={{ marginBottom: "1.5rem" }}>
        <h2>{editingId ? "Edit Membership Plan" : "Add Membership Plan"}</h2>
        <form className="dash-form" onSubmit={onSubmit}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem" }}>
            <label className="field" style={{ flex: "1 1 200px" }}>
              <span>Category / Plan Name</span>
              <input
                className="input"
                required
                minLength={2}
                maxLength={80}
                placeholder="e.g. SME"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </label>
            <label className="field" style={{ flex: "2 1 240px" }}>
              <span>Subtitle Tag</span>
              <input
                className="input"
                required
                minLength={2}
                maxLength={120}
                placeholder="e.g. Small and medium-sized companies"
                value={tag}
                onChange={(e) => setTag(e.target.value)}
              />
            </label>
            <label className="field" style={{ flex: "1 1 160px" }}>
              <span>Fee / Price Label (optional)</span>
              <input
                className="input"
                maxLength={80}
                placeholder="e.g. EUR 500 / year"
                value={priceLabel}
                onChange={(e) => setPriceLabel(e.target.value)}
              />
            </label>
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem" }}>
            <label className="field" style={{ flex: "1 1 220px" }}>
              <span>Icon (used on /apply form)</span>
              <select className="input" value={iconName} onChange={(e) => setIconName(e.target.value)}>
                {ICONS.map((ic) => (
                  <option key={ic.value} value={ic.value}>{ic.label}</option>
                ))}
              </select>
            </label>
            <label className="field" style={{ flex: "0 1 120px" }}>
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
            <span>Target Audience (&ldquo;For&rdquo; description)</span>
            <textarea
              className="input"
              rows={2}
              required
              minLength={4}
              maxLength={500}
              placeholder="Who this membership category is designed for."
              value={audience}
              onChange={(e) => setAudience(e.target.value)}
            />
          </label>

          <label className="field">
            <span>Benefits (one bullet point per line)</span>
            <textarea
              className="input"
              rows={4}
              required
              placeholder={"Company profile and directory listing\nB2B introductions\nNetworking events"}
              value={benefitsText}
              onChange={(e) => setBenefitsText(e.target.value)}
            />
          </label>

          <div style={{ display: "flex", flexWrap: "wrap", gap: "1.5rem" }}>
            <label className="check">
              <input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} />
              <span>Highlight as recommended / featured plan</span>
            </label>
            <label className="check">
              <input type="checkbox" checked={published} onChange={(e) => setPublished(e.target.checked)} />
              <span>Published (visible on /membership and /apply)</span>
            </label>
          </div>

          <div style={{ display: "flex", gap: "0.75rem" }}>
            <button type="submit" className="btn btn--primary btn--sm" disabled={busy}>
              {busy ? "Saving…" : editingId ? "Save Changes" : "Add Plan"}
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
              <th>Plan &amp; Benefits</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {ordered.map((p) => (
              <tr key={p.id}>
                <td style={{ whiteSpace: "nowrap" }}>
                  <strong>{p.sortOrder}</strong>{" "}
                  <button
                    type="button"
                    className="btn btn--secondary btn--sm"
                    onClick={() => updateMeta(p, { sortOrder: Math.max(0, p.sortOrder - 1) })}
                    title="Move up"
                  >
                    ↑
                  </button>{" "}
                  <button
                    type="button"
                    className="btn btn--secondary btn--sm"
                    onClick={() => updateMeta(p, { sortOrder: p.sortOrder + 1 })}
                    title="Move down"
                  >
                    ↓
                  </button>
                </td>
                <td>
                  <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "0.5rem" }}>
                    <strong>{p.name}</strong>
                    <span className="dash-badge">{p.tag}</span>
                    {p.priceLabel && <span className="dash-badge">{p.priceLabel}</span>}
                    {p.featured && <span className="dash-badge">Featured</span>}
                  </div>
                  <p style={{ margin: "0.35rem 0 0", fontSize: "0.86rem", color: "var(--color-text-muted)" }}>
                    {p.audience}
                  </p>
                  <div style={{ marginTop: "0.25rem", fontSize: "0.82rem", color: "var(--color-text-muted)" }}>
                    {p.benefits.length} benefits: {p.benefits.join(" · ")}
                  </div>
                </td>
                <td>
                  <button
                    type="button"
                    className="btn btn--secondary btn--sm"
                    onClick={() => updateMeta(p, { published: !p.published })}
                  >
                    {p.published ? "Published" : "Hidden"}
                  </button>
                </td>
                <td style={{ whiteSpace: "nowrap" }}>
                  <button type="button" className="btn btn--secondary btn--sm" onClick={() => startEdit(p)}>
                    Edit
                  </button>{" "}
                  <button type="button" className="btn btn--secondary btn--sm" onClick={() => onDelete(p.id)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {!ordered.length && <tr><td colSpan={4}>No membership plans configured yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
