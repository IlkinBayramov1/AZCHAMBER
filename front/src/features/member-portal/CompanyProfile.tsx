"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { getPortalDashboard, STANDARD_SECTORS, updatePortalCompany } from "../../api/portal.api";

export default function CompanyProfile() {
  const [name, setName] = useState("");
  const [sector, setSector] = useState("");
  const [country, setCountry] = useState("Hungary");
  const [website, setWebsite] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    getPortalDashboard()
      .then((res) => {
        if (res.company) {
          setName(res.company.name);
          setSector(res.company.sector ?? "");
          setCountry(res.company.country ?? "Hungary");
          setWebsite(res.company.website ?? "");
          setDescription(res.company.description ?? "");
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setMessage("");
    setError("");
    setSaving(true);
    try {
      const res = await updatePortalCompany({ name, sector, country, website, description });
      setMessage(res.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update company profile.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p>Loading company profile…</p>;

  return (
    <div>
      <div className="dash-head">
        <h1>Company Profile</h1>
      </div>
      <div className="dash-card" style={{ maxWidth: 680 }}>
        <form onSubmit={onSubmit} className="dash-form">
          <label className="field">
            <span>Company Name</span>
            <input className="input" required value={name} onChange={(e) => setName(e.target.value)} />
          </label>
          <label className="field">
            <span>Primary Sector (used for matching member Tenders &amp; RFPs)</span>
            <input
              className="input"
              list="portal-sector-list"
              value={sector}
              onChange={(e) => setSector(e.target.value)}
              placeholder="e.g. Energy & renewables, ICT, Logistics & transport"
            />
            <datalist id="portal-sector-list">
              {STANDARD_SECTORS.map((s) => (
                <option key={s} value={s} />
              ))}
            </datalist>
          </label>
          <label className="field">
            <span>Country</span>
            <input className="input" required value={country} onChange={(e) => setCountry(e.target.value)} />
          </label>
          <label className="field">
            <span>Website</span>
            <input className="input" type="url" value={website} onChange={(e) => setWebsite(e.target.value)} placeholder="https://company.com" />
          </label>
          <label className="field">
            <span>Company Overview</span>
            <textarea className="input" rows={4} value={description} onChange={(e) => setDescription(e.target.value)} />
          </label>
          {message && <p className="dash-ok">{message}</p>}
          {error && <p className="dash-error">{error}</p>}
          <button type="submit" className="btn btn--primary" disabled={saving}>
            {saving ? "Saving…" : "Save Company Profile"}
          </button>
        </form>
      </div>
    </div>
  );
}
