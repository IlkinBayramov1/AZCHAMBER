"use client";

import { useEffect, useMemo, useState } from "react";
import {
  createAdminCompany,
  deleteAdminCompany,
  getAdminCompanies,
  updateAdminCompany,
  updateAdminCompanyDetails,
} from "../../api/admin.api";
import type { AdminCompanyItem } from "../../api/admin.api";
import { SECTORS } from "../../data/members";

const TIERS = [
  { value: "INDIVIDUAL", label: "Individual" },
  { value: "SME", label: "SME" },
  { value: "CORPORATE", label: "Corporate" },
  { value: "INTERNATIONAL", label: "International" },
  { value: "INSTITUTIONAL", label: "Institutional" },
] as const;

const MAX_LOGO_BYTES = 5 * 1024 * 1024;
const ALLOWED_EXT = [".png", ".jpg", ".jpeg", ".webp"];

function initials(name: string) {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() ?? "")
      .join("") || "CO"
  );
}

function buildCompanyFormData(fields: {
  name: string;
  sector: string;
  country: string;
  city: string;
  website: string;
  description: string;
  membershipTier: string;
  memberSince: number;
  verified: boolean;
  published: boolean;
  removeLogo?: boolean;
  logo?: File | null;
}) {
  const fd = new FormData();
  fd.append("name", fields.name.trim());
  fd.append("sector", fields.sector.trim());
  fd.append("country", fields.country.trim());
  fd.append("city", fields.city.trim());
  fd.append("website", fields.website.trim());
  fd.append("description", fields.description.trim());
  fd.append("membershipTier", fields.membershipTier);
  fd.append("memberSince", String(fields.memberSince || new Date().getFullYear()));
  fd.append("verified", String(fields.verified));
  fd.append("published", String(fields.published));
  fd.append("removeLogo", String(Boolean(fields.removeLogo)));
  if (fields.logo) {
    fd.append("logo", fields.logo);
  }
  return fd;
}

export default function MembersPage() {
  const currentYear = new Date().getFullYear();
  const [companies, setCompanies] = useState<AdminCompanyItem[]>([]);
  const [query, setQuery] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingExistingLogo, setEditingExistingLogo] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [sector, setSector] = useState("");
  const [country, setCountry] = useState("Hungary");
  const [city, setCity] = useState("");
  const [website, setWebsite] = useState("");
  const [description, setDescription] = useState("");
  const [membershipTier, setMembershipTier] = useState("SME");
  const [memberSince, setMemberSince] = useState(currentYear);
  const [verified, setVerified] = useState(true);
  const [published, setPublished] = useState(true);
  const [removeLogo, setRemoveLogo] = useState(false);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [fileKey, setFileKey] = useState(0);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    getAdminCompanies()
      .then((res) => setCompanies(res.companies))
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load companies."));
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

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return companies;
    return companies.filter((c) =>
      `${c.name} ${c.sector ?? ""} ${c.country} ${c.city ?? ""} ${c.user?.email ?? ""}`.toLowerCase().includes(q)
    );
  }, [companies, query]);

  const resetForm = () => {
    setEditingId(null);
    setEditingExistingLogo(null);
    setName("");
    setSector("");
    setCountry("Hungary");
    setCity("");
    setWebsite("");
    setDescription("");
    setMembershipTier("SME");
    setMemberSince(currentYear);
    setVerified(true);
    setPublished(true);
    setRemoveLogo(false);
    setLogoFile(null);
    setFileKey((k) => k + 1);
  };

  const startEdit = (c: AdminCompanyItem) => {
    setError("");
    setNotice("");
    setEditingId(c.id);
    setEditingExistingLogo(c.logoUrl ?? null);
    setName(c.name);
    setSector(c.sector ?? "");
    setCountry(c.country);
    setCity(c.city ?? "");
    setWebsite(c.website ?? "");
    setDescription(c.description ?? "");
    setMembershipTier(c.membershipTier || "SME");
    setMemberSince(c.memberSince || currentYear);
    setVerified(c.verified);
    setPublished(c.published);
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
    if (!ALLOWED_EXT.some((ext) => lower.endsWith(ext))) {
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
      const fd = buildCompanyFormData({
        name,
        sector,
        country,
        city,
        website,
        description,
        membershipTier,
        memberSince: Number(memberSince) || currentYear,
        verified,
        published,
        removeLogo,
        logo: logoFile,
      });

      if (editingId) {
        const res = await updateAdminCompanyDetails(editingId, fd);
        setCompanies((prev) => prev.map((x) => (x.id === editingId ? res.company : x)));
        setNotice(`Member "${res.company.name}" updated.`);
      } else {
        const res = await createAdminCompany(fd);
        setCompanies((prev) => [res.company, ...prev]);
        setNotice(`Member "${res.company.name}" added.`);
      }
      resetForm();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save member company.");
    } finally {
      setBusy(false);
    }
  };

  const toggleFlags = async (c: AdminCompanyItem, patch: Partial<Pick<AdminCompanyItem, "verified" | "published">>) => {
    setError("");
    try {
      const res = await updateAdminCompany(c.id, {
        verified: patch.verified ?? c.verified,
        published: patch.published ?? c.published,
      });
      setCompanies((prev) => prev.map((x) => (x.id === c.id ? res.company : x)));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Update failed.");
    }
  };

  const onDelete = async (id: string) => {
    setError("");
    setNotice("");
    try {
      await deleteAdminCompany(id);
      setCompanies((prev) => prev.filter((x) => x.id !== id));
      if (editingId === id) resetForm();
      setNotice("Member company removed.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete company.");
    }
  };

  const activePreviewUrl = logoPreview || (!removeLogo ? editingExistingLogo : null);

  return (
    <div>
      <div className="dash-head">
        <h1>Companies &amp; Members (/members)</h1>
        <input
          type="search"
          aria-label="Filter companies"
          placeholder="Search name, sector, country…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          style={{ padding: "0.5rem 0.75rem", border: "1px solid var(--color-border-strong)", borderRadius: "var(--radius)", minWidth: 240 }}
        />
      </div>

      {error && <p className="dash-error" style={{ marginBottom: "1rem" }}>{error}</p>}
      {notice && <p className="dash-ok" style={{ marginBottom: "1rem" }}>{notice}</p>}

      <div className="dash-card" style={{ marginBottom: "1.5rem" }}>
        <h2>{editingId ? "Edit Member Company" : "Add Member Company"}</h2>
        <form className="dash-form" onSubmit={onSubmit}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem" }}>
            <label className="field" style={{ flex: "2 1 240px" }}>
              <span>Company / Member Name</span>
              <input
                className="input"
                required
                minLength={2}
                maxLength={160}
                placeholder="e.g. Caspian Freight Solutions"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </label>
            <label className="field" style={{ flex: "1 1 180px" }}>
              <span>Sector</span>
              <input
                className="input"
                list="azcham-sectors"
                maxLength={120}
                placeholder="Select or type sector"
                value={sector}
                onChange={(e) => setSector(e.target.value)}
              />
              <datalist id="azcham-sectors">
                {SECTORS.map((s) => (
                  <option key={s} value={s} />
                ))}
              </datalist>
            </label>
            <label className="field" style={{ flex: "1 1 150px" }}>
              <span>Membership Tier</span>
              <select className="input" value={membershipTier} onChange={(e) => setMembershipTier(e.target.value)}>
                {TIERS.map((t) => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>
            </label>
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem" }}>
            <label className="field" style={{ flex: "1 1 160px" }}>
              <span>Country</span>
              <input
                className="input"
                required
                minLength={2}
                maxLength={80}
                value={country}
                onChange={(e) => setCountry(e.target.value)}
              />
            </label>
            <label className="field" style={{ flex: "1 1 160px" }}>
              <span>City (optional)</span>
              <input
                className="input"
                maxLength={100}
                placeholder="Budapest / Baku"
                value={city}
                onChange={(e) => setCity(e.target.value)}
              />
            </label>
            <label className="field" style={{ flex: "2 1 220px" }}>
              <span>Website (optional)</span>
              <input
                className="input"
                maxLength={255}
                placeholder="https://company.example"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
              />
            </label>
            <label className="field" style={{ flex: "0 1 110px" }}>
              <span>Member Since</span>
              <input
                className="input"
                type="number"
                min={2000}
                max={2100}
                value={memberSince}
                onChange={(e) => setMemberSince(Number(e.target.value))}
              />
            </label>
          </div>

          <label className="field">
            <span>Description (optional)</span>
            <textarea
              className="input"
              rows={2}
              maxLength={2000}
              placeholder="Brief overview of company activities."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </label>

          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "1rem" }}>
            <label className="field" style={{ flex: "1 1 260px" }}>
              <span>{editingId ? "Company Logo (optional replacement)" : "Company Logo (optional)"}</span>
              <input
                key={fileKey}
                type="file"
                className="input input--file"
                accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp"
                onChange={onLogoChange}
              />
              <span className="field__hint">PNG, JPG or WEBP up to 5 MB. Used on /members and Home showcase.</span>
            </label>
            {activePreviewUrl && (
              <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                <img
                  src={activePreviewUrl}
                  alt="Company logo preview"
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

          <div style={{ display: "flex", flexWrap: "wrap", gap: "1.5rem" }}>
            <label className="check">
              <input type="checkbox" checked={verified} onChange={(e) => setVerified(e.target.checked)} />
              <span>Verified member</span>
            </label>
            <label className="check">
              <input type="checkbox" checked={published} onChange={(e) => setPublished(e.target.checked)} />
              <span>Published on public /members directory</span>
            </label>
          </div>

          <div style={{ display: "flex", gap: "0.75rem" }}>
            <button type="submit" className="btn btn--primary btn--sm" disabled={busy}>
              {busy ? "Saving…" : editingId ? "Save Changes" : "Add Member"}
            </button>
            {editingId && (
              <button type="button" className="btn btn--secondary btn--sm" onClick={resetForm}>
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
              <th>Company</th>
              <th>Sector &amp; Tier</th>
              <th>Source / Account</th>
              <th>Verified</th>
              <th>Public /members</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((c) => (
              <tr key={c.id}>
                <td>
                  <div style={{ display: "flex", alignItems: "flex-start", gap: "0.75rem" }}>
                    {c.logoUrl ? (
                      <img
                        src={c.logoUrl}
                        alt={c.name}
                        style={{ width: 42, height: 42, objectFit: "contain", border: "1px solid var(--color-border)", borderRadius: "var(--radius)", padding: 4, background: "#fff", flexShrink: 0 }}
                      />
                    ) : (
                      <span
                        aria-hidden="true"
                        style={{ width: 42, height: 42, display: "grid", placeItems: "center", borderRadius: "var(--radius)", background: "var(--color-primary-dark)", color: "#fff", fontSize: "0.78rem", fontWeight: 700, flexShrink: 0 }}
                      >
                        {initials(c.name)}
                      </span>
                    )}
                    <div>
                      <strong>{c.name}</strong>
                      <div style={{ fontSize: "0.85rem", color: "var(--color-text-muted)" }}>
                        {[c.city, c.country, `Since ${c.memberSince}`].filter(Boolean).join(" · ")}
                        {c.website && (
                          <>
                            {" · "}
                            <a href={c.website} target="_blank" rel="noopener noreferrer">Website</a>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </td>
                <td>
                  <div>{c.sector || "—"}</div>
                  <span className="dash-badge" style={{ marginTop: "0.25rem" }}>{c.membershipTier}</span>
                </td>
                <td>
                  {c.user ? (
                    <span style={{ fontSize: "0.85rem" }}>{c.user.email}</span>
                  ) : (
                    <span className="dash-badge">Admin-added</span>
                  )}
                </td>
                <td>
                  <button
                    type="button"
                    className="btn btn--secondary btn--sm"
                    onClick={() => toggleFlags(c, { verified: !c.verified })}
                  >
                    {c.verified ? "Verified" : "Pending"}
                  </button>
                </td>
                <td>
                  <button
                    type="button"
                    className="btn btn--secondary btn--sm"
                    onClick={() => toggleFlags(c, { published: !c.published })}
                  >
                    {c.published ? "Published" : "Hidden"}
                  </button>
                </td>
                <td style={{ whiteSpace: "nowrap" }}>
                  <button type="button" className="btn btn--secondary btn--sm" onClick={() => startEdit(c)}>
                    Edit
                  </button>{" "}
                  <button type="button" className="btn btn--secondary btn--sm" onClick={() => onDelete(c.id)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {!visible.length && <tr><td colSpan={6}>No companies found yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
