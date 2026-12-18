"use client";

import { useEffect, useState } from "react";
import { getPortalDashboard, updatePortalCompany } from "../../api/portal.api";

export default function CompanyProfile() {
  const [name, setName] = useState("");
  const [sector, setSector] = useState("");
  const [country, setCountry] = useState("Hungary");
  const [website, setWebsite] = useState("");
  const [description, setDescription] = useState("");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    getPortalDashboard()
      .then(res => {
        if (res.company) {
          setName(res.company.name);
          setSector(res.company.sector ?? "");
          setCountry(res.company.country);
          setWebsite(res.company.website ?? "");
          setDescription(res.company.description ?? "");
        }
      })
      .catch(() => undefined);
  }, []);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setStatus(null);
    try {
      const res = await updatePortalCompany({ name, sector, country, website, description });
      setStatus({ ok: true, text: res.message });
    } catch (err) {
      setStatus({ ok: false, text: err instanceof Error ? err.message : "Could not save company profile." });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <div className="dash-head">
        <h1>Company Profile</h1>
      </div>
      <div className="dash-card">
        <form className="dash-form" onSubmit={onSubmit}>
          <label className="field"><span>Company Name</span><input required value={name} onChange={e => setName(e.target.value)} /></label>
          <label className="field"><span>Sector</span><input value={sector} onChange={e => setSector(e.target.value)} placeholder="e.g. Energy, Logistics, ICT" /></label>
          <label className="field"><span>Country</span><input required value={country} onChange={e => setCountry(e.target.value)} /></label>
          <label className="field"><span>Website</span><input type="url" value={website} onChange={e => setWebsite(e.target.value)} placeholder="https://example.az" /></label>
          <label className="field"><span>Description</span><textarea rows={4} value={description} onChange={e => setDescription(e.target.value)} /></label>
          {status && <p className={status.ok ? "dash-ok" : "dash-error"}>{status.text}</p>}
          <div><button type="submit" className="btn btn--primary" disabled={busy}>{busy ? "Saving…" : "Save Profile"}</button></div>
        </form>
      </div>
    </div>
  );
}
