"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  getAdminContactSettings,
  updateAdminContactSettings,
} from "../../api/admin.api";
import { buildGoogleMapsUrls } from "../../utils/maps";

export default function ContactSettingsPage() {
  const [leadText, setLeadText] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [workingHours, setWorkingHours] = useState("");
  const [languages, setLanguages] = useState("");
  const [mapQuery, setMapQuery] = useState("");
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const [mapZoom, setMapZoom] = useState(16);

  const [busy, setBusy] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    getAdminContactSettings()
      .then((res) => {
        const c = res.contact;
        setLeadText(c.leadText ?? "");
        setAddress(c.address ?? "");
        setPhone(c.phone ?? "");
        setEmail(c.email ?? "");
        setWorkingHours(c.workingHours ?? "");
        setLanguages(c.languages ?? "");
        setMapQuery(c.mapQuery ?? "");
        setLatitude(c.latitude !== null && c.latitude !== undefined ? String(c.latitude) : "");
        setLongitude(c.longitude !== null && c.longitude !== undefined ? String(c.longitude) : "");
        setMapZoom(c.mapZoom ?? 16);
        setLoaded(true);
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : "Failed to load contact settings.");
        setLoaded(true);
      });
  }, []);

  const parsedLat = latitude.trim() ? Number(latitude.trim()) : null;
  const parsedLng = longitude.trim() ? Number(longitude.trim()) : null;

  const mapUrls = useMemo(
    () =>
      buildGoogleMapsUrls({
        address,
        mapQuery,
        latitude: parsedLat !== null && Number.isFinite(parsedLat) ? parsedLat : null,
        longitude: parsedLng !== null && Number.isFinite(parsedLng) ? parsedLng : null,
        zoom: mapZoom,
      }),
    [address, mapQuery, parsedLat, parsedLng, mapZoom]
  );

  const onSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setNotice("");

    const hasLat = latitude.trim().length > 0;
    const hasLng = longitude.trim().length > 0;
    if (hasLat !== hasLng) {
      setError("Please enter both Latitude and Longitude coordinates, or leave both empty.");
      return;
    }
    if (hasLat && (Number.isNaN(parsedLat) || parsedLat === null || parsedLat < -90 || parsedLat > 90)) {
      setError("Latitude must be a number between -90 and 90.");
      return;
    }
    if (hasLng && (Number.isNaN(parsedLng) || parsedLng === null || parsedLng < -180 || parsedLng > 180)) {
      setError("Longitude must be a number between -180 and 180.");
      return;
    }

    setBusy(true);
    try {
      const res = await updateAdminContactSettings({
        leadText: leadText.trim(),
        address: address.trim(),
        phone: phone.trim() || null,
        email: email.trim() || null,
        workingHours: workingHours.trim(),
        languages: languages.trim(),
        mapQuery: mapQuery.trim() || null,
        latitude: hasLat ? parsedLat : null,
        longitude: hasLng ? parsedLng : null,
        mapZoom: Math.min(20, Math.max(1, Number(mapZoom) || 16)),
      });
      setMapZoom(res.contact.mapZoom);
      setNotice("Contact details and Google Maps settings saved.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save contact settings.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <div className="dash-head">
        <h1>Contact &amp; Google Maps (/contact)</h1>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem" }}>
          <Link href="/admin/submissions?category=CONTACT" className="btn btn--secondary btn--sm">
            View Contact Inquiries
          </Link>
          <a href="/contact" target="_blank" rel="noopener noreferrer" className="btn btn--secondary btn--sm">
            Open /contact page
          </a>
        </div>
      </div>

      {error && <p className="dash-error" style={{ marginBottom: "1rem" }}>{error}</p>}
      {notice && <p className="dash-ok" style={{ marginBottom: "1rem" }}>{notice}</p>}

      {!loaded ? (
        <div className="dash-card"><p>Loading settings…</p></div>
      ) : (
        <div style={{ display: "grid", gap: "1.5rem", gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))", alignItems: "start" }}>
          <div className="dash-card">
            <h2>Secretariat Contact Information</h2>
            <form className="dash-form" onSubmit={onSave}>
              <label className="field">
                <span>Introductory Lead Text</span>
                <textarea
                  className="input"
                  rows={3}
                  required
                  minLength={5}
                  maxLength={600}
                  value={leadText}
                  onChange={(e) => setLeadText(e.target.value)}
                />
              </label>

              <label className="field">
                <span>Displayed Office Address</span>
                <input
                  className="input"
                  required
                  minLength={3}
                  maxLength={240}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                />
              </label>

              <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem" }}>
                <label className="field" style={{ flex: "1 1 180px" }}>
                  <span>Phone</span>
                  <input className="input" maxLength={60} value={phone} onChange={(e) => setPhone(e.target.value)} />
                </label>
                <label className="field" style={{ flex: "1 1 200px" }}>
                  <span>Email</span>
                  <input className="input" type="email" maxLength={160} value={email} onChange={(e) => setEmail(e.target.value)} />
                </label>
              </div>

              <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem" }}>
                <label className="field" style={{ flex: "1 1 180px" }}>
                  <span>Working Hours</span>
                  <input className="input" required maxLength={120} value={workingHours} onChange={(e) => setWorkingHours(e.target.value)} />
                </label>
                <label className="field" style={{ flex: "1 1 200px" }}>
                  <span>Languages</span>
                  <input className="input" required maxLength={160} value={languages} onChange={(e) => setLanguages(e.target.value)} />
                </label>
              </div>

              <hr style={{ border: 0, borderTop: "1px solid var(--color-border)", margin: "0.5rem 0" }} />
              <h3 style={{ margin: 0, fontSize: "1rem" }}>Google Maps Configuration</h3>

              <label className="field">
                <span>Google Maps Search Address / Place Query</span>
                <input
                  className="input"
                  maxLength={240}
                  placeholder="e.g. Törökvész út 12/B, 1022 Budapest, Hungary"
                  value={mapQuery}
                  onChange={(e) => setMapQuery(e.target.value)}
                />
                <span className="field__hint">Used to pinpoint the location on Google Maps when GPS coordinates are blank.</span>
              </label>

              <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem" }}>
                <label className="field" style={{ flex: "1 1 120px" }}>
                  <span>Latitude (optional)</span>
                  <input
                    className="input"
                    type="number"
                    step="any"
                    placeholder="47.5208"
                    value={latitude}
                    onChange={(e) => setLatitude(e.target.value)}
                  />
                </label>
                <label className="field" style={{ flex: "1 1 120px" }}>
                  <span>Longitude (optional)</span>
                  <input
                    className="input"
                    type="number"
                    step="any"
                    placeholder="19.0195"
                    value={longitude}
                    onChange={(e) => setLongitude(e.target.value)}
                  />
                </label>
                <label className="field" style={{ flex: "1 1 90px" }}>
                  <span>Zoom (1–20)</span>
                  <input
                    className="input"
                    type="number"
                    min={1}
                    max={20}
                    value={mapZoom}
                    onChange={(e) => setMapZoom(Number(e.target.value) || 16)}
                  />
                </label>
              </div>

              <div>
                <button type="submit" className="btn btn--primary btn--sm" disabled={busy}>
                  {busy ? "Saving…" : "Save Contact & Map Settings"}
                </button>
              </div>
            </form>
          </div>

          <div className="dash-card">
            <h2>Live Google Maps Preview</h2>
            <p style={{ fontSize: "0.875rem", color: "var(--color-text-muted)", marginBottom: "0.75rem" }}>
              Active pin target: <strong>{mapUrls.queryTarget}</strong> (zoom {mapUrls.zoom})
            </p>
            <iframe
              title={`Preview map for ${mapUrls.displayPlace}`}
              src={mapUrls.embedUrl}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              style={{
                width: "100%",
                height: 360,
                border: "1px solid var(--color-border)",
                borderRadius: "var(--radius)",
                display: "block",
              }}
            />
            <div style={{ display: "flex", gap: "1rem", marginTop: "0.75rem", fontSize: "0.875rem" }}>
              <a href={mapUrls.searchUrl} target="_blank" rel="noopener noreferrer">Open in Google Maps →</a>
              <a href={mapUrls.directionsUrl} target="_blank" rel="noopener noreferrer">Get directions →</a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
