"use client";

import { useEffect, useMemo, useState } from "react";
import {
  createAdminPartner,
  deleteAdminPartner,
  getAdminPartners,
  updateAdminPartner,
} from "../../api/admin.api";
import type { AdminPartnerItem } from "../../api/admin.api";

const ALL = "all";
const CATEGORIES = [
  "Chamber of commerce",
  "Business association",
  "Trade promotion",
  "Public institution",
  "University",
  "Financial institution",
  "Advisory & legal",
  "Logistics & trade",
  "Corporate partner",
] as const;

const MAX_LOGO_BYTES = 5 * 1024 * 1024;
const ALLOWED_LOGO_EXT = [".png", ".jpg", ".jpeg", ".webp"];

function initials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("") || "AZ";
}

function buildPartnerFormData(fields: {
  name: string;
  category: string;
  country: string;
  agreementType: string;
  signedDate: string;
  website: string;
  description: string;
  sortOrder: number;
  published: boolean;
  removeLogo?: boolean;
  logo?: File | null;
}) {
  const fd = new FormData();
  fd.append("name", fields.name.trim());
  fd.append("category", fields.category);
  fd.append("country", fields.country.trim());
  fd.append("agreementType", fields.agreementType.trim());
  fd.append("signedDate", fields.signedDate.trim());
  fd.append("website", fields.website.trim());
  fd.append("description", fields.description.trim());
  fd.append("sortOrder", String(fields.sortOrder));
  fd.append("published", String(fields.published));
  fd.append("removeLogo", String(Boolean(fields.removeLogo)));
  if (fields.logo) {
    fd.append("logo", fields.logo);
  }
  return fd;
}

export default function PartnersPage() {
  const [partners, setPartners] = useState<AdminPartnerItem[]>([]);
  const [filterCategory, setFilterCategory] = useState<string>(ALL);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingExistingLogo, setEditingExistingLogo] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [category, setCategory] = useState<string>(CATEGORIES[0]);
  const [country, setCountry] = useState("Hungary");
  const [agreementType, setAgreementType] = useState("");
  const [signedDate, setSignedDate] = useState("");
  const [website, setWebsite] = useState("");
  const [description, setDescription] = useState("");
  const [sortOrder, setSortOrder] = useState(1);
  const [published, setPublished] = useState(true);
  const [removeLogo, setRemoveLogo] = useState(false);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [fileKey, setFileKey] = useState(0);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    getAdminPartners()
      .then((res) => {
        setPartners(res.partners);
        const maxOrder = res.partners.reduce((m, p) => Math.max(m, p.sortOrder), 0);
        setSortOrder(maxOrder + 1);
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load partners."));
  }, []);

  useEffect(() => {
    if (!logoFile) {
      setLogoPreview(null);
      return;
    }
    const url = URL.createObjectURL(logoFile);
    setLogoPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [logoFile]);

  const visible = useMemo(
    () =>
      partners
        .filter((p) => filterCategory === ALL || p.category === filterCategory)
        .sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name)),
    [partners, filterCategory]
  );

  const resetForm = (list = partners, nextCategory = filterCategory === ALL ? CATEGORIES[0] : filterCategory) => {
    setEditingId(null);
    setEditingExistingLogo(null);
    setName("");
    setCategory(nextCategory);
    setCountry("Hungary");
    setAgreementType("");
    setSignedDate("");
    setWebsite("");
    setDescription("");
    const maxOrder = list.reduce((m, p) => Math.max(m, p.sortOrder), 0);
    setSortOrder(maxOrder + 1);
    setPublished(true);
    setRemoveLogo(false);
    setLogoFile(null);
    setFileKey((k) => k + 1);
  };

  const startEdit = (item: AdminPartnerItem) => {
    setError("");
    setNotice("");
    setEditingId(item.id);
    setEditingExistingLogo(item.logoUrl ?? null);
    setName(item.name);
    setCategory(item.category);
    setCountry(item.country);
    setAgreementType(item.agreementType ?? "");
    setSignedDate(item.signedDate ?? "");
    setWebsite(item.website ?? "");
    setDescription(item.description ?? "");
    setSortOrder(item.sortOrder);
    setPublished(item.published);
    setRemoveLogo(false);
    setLogoFile(null);
    setFileKey((k) => k + 1);
  };

  const onLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError("");
    const picked = e.target.files?.[0] ?? null;
    if (!picked) {
      setLogoFile(null);
      return;
    }
    const lower = picked.name.toLowerCase();
    if (!ALLOWED_LOGO_EXT.some((ext) => lower.endsWith(ext))) {
      setError("Only PNG, JPG, or WEBP logo images are supported.");
      setLogoFile(null);
      setFileKey((k) => k + 1);
      return;
    }
    if (picked.size > MAX_LOGO_BYTES) {
      setError("Logo image exceeds the 5 MB limit.");
      setLogoFile(null);
      setFileKey((k) => k + 1);
      return;
    }
    setRemoveLogo(false);
    setLogoFile(picked);
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setNotice("");
    setBusy(true);

    try {
      const fd = buildPartnerFormData({
        name,
        category,
        country,
        agreementType,
        signedDate,
        website,
        description,
        sortOrder: Number(sortOrder) || 0,
        published,
        removeLogo,
        logo: logoFile,
      });

      if (editingId) {
        const res = await updateAdminPartner(editingId, fd);
        const nextList = partners.map((p) => (p.id === editingId ? res.partner : p));
        setPartners(nextList);
        setNotice(`Partner "${res.partner.name}" updated.`);
        resetForm(nextList, res.partner.category);
      } else {
        const res = await createAdminPartner(fd);
        const nextList = [...partners, res.partner];
        setPartners(nextList);
        setNotice(`Partner "${res.partner.name}" added.`);
        resetForm(nextList, res.partner.category);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save partner.");
    } finally {
      setBusy(false);
    }
  };

  const updateMeta = async (item: AdminPartnerItem, patch: Partial<Pick<AdminPartnerItem, "published" | "sortOrder">>) => {
    setError("");
    try {
      const fd = buildPartnerFormData({
        name: item.name,
        category: item.category,
        country: item.country,
        agreementType: item.agreementType ?? "",
        signedDate: item.signedDate ?? "",
        website: item.website ?? "",
        description: item.description ?? "",
        sortOrder: patch.sortOrder ?? item.sortOrder,
        published: patch.published ?? item.published,
      });
      const res = await updateAdminPartner(item.id, fd);
      setPartners((prev) => prev.map((p) => (p.id === item.id ? res.partner : p)));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update partner.");
    }
  };

  const onDelete = async (id: string) => {
    setError("");
    setNotice("");
    try {
      await deleteAdminPartner(id);
      const nextList = partners.filter((p) => p.id !== id);
      setPartners(nextList);
      if (editingId === id) resetForm(nextList);
      setNotice("Partner removed.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete partner.");
    }
  };

  const activePreviewUrl = logoPreview || (!removeLogo ? editingExistingLogo : null);

  return (
    <div>
      <div className="dash-head">
        <h1>Our Partners (/partnerships)</h1>
        <select
          aria-label="Filter by category"
          value={filterCategory}
          onChange={(e) => {
            const next = e.target.value;
            setFilterCategory(next);
            if (!editingId && next !== ALL) setCategory(next);
          }}
          style={{ padding: "0.5rem 0.75rem", border: "1px solid var(--color-border-strong)", borderRadius: "var(--radius)" }}
        >
          <option value={ALL}>All categories ({partners.length})</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c} ({partners.filter((p) => p.category === c).length})
            </option>
          ))}
        </select>
      </div>

      {error && <p className="dash-error" style={{ marginBottom: "1rem" }}>{error}</p>}
      {notice && <p className="dash-ok" style={{ marginBottom: "1rem" }}>{notice}</p>}

      <div className="dash-card" style={{ marginBottom: "1.5rem" }}>
        <h2>{editingId ? "Edit Confirmed Partner" : "Add Confirmed Partner"}</h2>
        <form className="dash-form" onSubmit={onSubmit}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem" }}>
            <label className="field" style={{ flex: "2 1 240px" }}>
              <span>Organisation Name</span>
              <input
                className="input"
                required
                minLength={2}
                maxLength={200}
                placeholder="e.g. Budapest Chamber of Commerce"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </label>
            <label className="field" style={{ flex: "1 1 180px" }}>
              <span>Category</span>
              <select className="input" value={category} onChange={(e) => setCategory(e.target.value)}>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </label>
            <label className="field" style={{ flex: "1 1 140px" }}>
              <span>Country</span>
              <input
                className="input"
                required
                minLength={2}
                maxLength={80}
                placeholder="Hungary / Azerbaijan"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
              />
            </label>
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem" }}>
            <label className="field" style={{ flex: "1 1 180px" }}>
              <span>Agreement Type (optional)</span>
              <input
                className="input"
                maxLength={80}
                placeholder="e.g. MoU, Bilateral agreement"
                value={agreementType}
                onChange={(e) => setAgreementType(e.target.value)}
              />
            </label>
            <label className="field" style={{ flex: "1 1 160px" }}>
              <span>Signed Date (optional)</span>
              <input
                className="input"
                type="date"
                value={signedDate}
                onChange={(e) => setSignedDate(e.target.value)}
              />
            </label>
            <label className="field" style={{ flex: "2 1 220px" }}>
              <span>Website (optional)</span>
              <input
                className="input"
                maxLength={255}
                placeholder="https://example.org"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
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
            <span>Cooperation Summary (optional)</span>
            <textarea
              className="input"
              rows={3}
              maxLength={600}
              placeholder="Short description of cooperation scope shown in Our Partners."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </label>

          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "1rem" }}>
            <label className="field" style={{ flex: "1 1 260px" }}>
              <span>{editingId ? "Partner Logo (optional replacement)" : "Partner Logo (optional)"}</span>
              <input
                key={fileKey}
                type="file"
                className="input input--file"
                accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp"
                onChange={onLogoChange}
              />
              <span className="field__hint">PNG, JPG or WEBP up to 5 MB. If omitted, a monogram crest is shown.</span>
            </label>
            {activePreviewUrl && (
              <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                <img
                  src={activePreviewUrl}
                  alt="Partner logo preview"
                  style={{ width: 56, height: 56, objectFit: "contain", border: "1px solid var(--color-border)", borderRadius: "var(--radius)", padding: 4, background: "#fff" }}
                />
                {editingExistingLogo && !logoPreview && (
                  <label className="check" style={{ margin: 0 }}>
                    <input
                      type="checkbox"
                      checked={removeLogo}
                      onChange={(e) => setRemoveLogo(e.target.checked)}
                    />
                    <span>Remove logo</span>
                  </label>
                )}
              </div>
            )}
          </div>

          <label className="check">
            <input type="checkbox" checked={published} onChange={(e) => setPublished(e.target.checked)} />
            <span>Published (visible in &ldquo;Our Partners&rdquo; on /partnerships)</span>
          </label>

          <div style={{ display: "flex", gap: "0.75rem" }}>
            <button type="submit" className="btn btn--primary btn--sm" disabled={busy}>
              {busy ? "Saving…" : editingId ? "Save Changes" : "Add Partner"}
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
              <th>Partner</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((p) => (
              <tr key={p.id}>
                <td><span className="dash-badge">{p.category}</span></td>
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
                  <div style={{ display: "flex", alignItems: "flex-start", gap: "0.75rem" }}>
                    {p.logoUrl ? (
                      <img
                        src={p.logoUrl}
                        alt={p.name}
                        style={{ width: 42, height: 42, objectFit: "contain", border: "1px solid var(--color-border)", borderRadius: "var(--radius)", padding: 4, background: "#fff", flexShrink: 0 }}
                      />
                    ) : (
                      <span
                        aria-hidden="true"
                        style={{ width: 42, height: 42, display: "grid", placeItems: "center", borderRadius: "var(--radius)", background: "var(--color-primary-dark)", color: "#fff", fontSize: "0.78rem", fontWeight: 700, flexShrink: 0 }}
                      >
                        {initials(p.name)}
                      </span>
                    )}
                    <div>
                      <strong>{p.name}</strong>
                      <div style={{ marginTop: "0.2rem", fontSize: "0.85rem", color: "var(--color-text-muted)" }}>
                        {[p.country, p.agreementType, p.signedDate].filter(Boolean).join(" · ")}
                        {p.website && (
                          <>
                            {" · "}
                            <a href={p.website} target="_blank" rel="noopener noreferrer">Website</a>
                          </>
                        )}
                      </div>
                      {p.description && (
                        <p style={{ margin: "0.3rem 0 0", fontSize: "0.85rem", color: "var(--color-text-muted)" }}>
                          {p.description}
                        </p>
                      )}
                    </div>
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
            {!visible.length && <tr><td colSpan={5}>No partners added yet for this category.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
