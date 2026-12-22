"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  createPortalEvent,
  deletePortalEvent,
  getPortalEvents,
  updatePortalEvent,
} from "../../api/portal.api";
import type { PortalEventItem } from "../../api/portal.api";
import { EVENT_TYPES, isUpcoming, todayIso } from "../../data/events";
import { IMG } from "../../data/images";
import type { ImgKey } from "../../data/images";
import { formatDateRange } from "../../utils";
import {
  buildEventFormData,
  richBodyToText,
  textToRichBodyJson,
  validateCoverImage,
} from "../../utils/richBody";

const IMAGE_KEYS = Object.keys(IMG) as ImgKey[];

export default function PortalEventsPage() {
  const today = todayIso();
  const [events, setEvents] = useState<PortalEventItem[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingExistingCover, setEditingExistingCover] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [type, setType] = useState<string>(EVENT_TYPES[0]);
  const [date, setDate] = useState(today);
  const [endDate, setEndDate] = useState("");
  const [time, setTime] = useState("10:00–12:00");
  const [city, setCity] = useState("Budapest");
  const [venue, setVenue] = useState("");
  const [imageKey, setImageKey] = useState<string>("conference");
  const [bodyText, setBodyText] = useState("");
  const [removeImage, setRemoveImage] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [fileKey, setFileKey] = useState(0);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    getPortalEvents()
      .then((res) => setEvents(res.events))
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load your events."));
  }, []);

  useEffect(() => {
    if (!imageFile) {
      setImagePreview(null);
      return;
    }
    const url = URL.createObjectURL(imageFile);
    setImagePreview(url);
    return () => URL.revokeObjectURL(url);
  }, [imageFile]);

  const sorted = useMemo(
    () => [...events].sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt)),
    [events],
  );

  const resetForm = () => {
    setEditingId(null);
    setEditingExistingCover(null);
    setTitle("");
    setSlug("");
    setType(EVENT_TYPES[0]);
    setDate(today);
    setEndDate("");
    setTime("10:00–12:00");
    setCity("Budapest");
    setVenue("");
    setImageKey("conference");
    setBodyText("");
    setRemoveImage(false);
    setImageFile(null);
    setImagePreview(null);
    setFileKey((k) => k + 1);
  };

  const startEdit = (ev: PortalEventItem) => {
    setEditingId(ev.id);
    setEditingExistingCover(ev.coverImageUrl ?? null);
    setTitle(ev.title);
    setSlug(ev.slug);
    setType(ev.type);
    setDate(ev.date || today);
    setEndDate(ev.end ?? "");
    setTime(ev.time || "10:00–12:00");
    setCity(ev.city || "Budapest");
    setVenue(ev.venue ?? "");
    setImageKey(ev.imageKey || "conference");
    setBodyText(richBodyToText(ev.body));
    setRemoveImage(false);
    setImageFile(null);
    setFileKey((k) => k + 1);
    setError("");
    setNotice("");
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setNotice("");

    const bodyJson = textToRichBodyJson(bodyText);
    if (bodyJson === "[]") {
      setError("Please add a programme description for your event.");
      return;
    }
    if (imageFile) {
      const imgErr = validateCoverImage(imageFile);
      if (imgErr) {
        setError(imgErr);
        return;
      }
    }

    setBusy(true);
    try {
      const fd = buildEventFormData({
        title,
        slug: slug || undefined,
        type,
        date,
        end: endDate || null,
        time,
        city,
        venue: venue || null,
        imageKey,
        bodyJson,
        published: true,
        removeImage,
        image: imageFile,
      });

      if (editingId) {
        const res = await updatePortalEvent(editingId, fd);
        setEvents((prev) => prev.map((x) => (x.id === editingId ? res.event : x)));
        setNotice("Event updated.");
      } else {
        const res = await createPortalEvent(fd);
        setEvents((prev) => [res.event, ...prev]);
        setNotice("Your event is now live on the public /events calendar.");
      }
      resetForm();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save event.");
    } finally {
      setBusy(false);
    }
  };

  const onDelete = async (id: string) => {
    setError("");
    setNotice("");
    try {
      await deletePortalEvent(id);
      setEvents((prev) => prev.filter((x) => x.id !== id));
      if (editingId === id) resetForm();
      setNotice("Event deleted.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete event.");
    }
  };

  const activePreview =
    imagePreview ||
    (!removeImage && editingExistingCover) ||
    (IMG[imageKey as ImgKey] ?? IMG.conference).src;

  return (
    <div>
      <div className="dash-head">
        <div>
          <h1>Promote Company Events</h1>
          <p className="dash-card__label">
            Promote workshops, product launches, forums or webinars. Promoted events appear on{" "}
            <Link href="/events">/events</Link> hosted by your company.
          </p>
        </div>
      </div>

      {error && <p className="dash-error" style={{ marginBottom: "1rem" }}>{error}</p>}
      {notice && <p className="dash-ok" style={{ marginBottom: "1rem" }}>{notice}</p>}

      <div className="dash-card" style={{ marginBottom: "1.5rem" }}>
        <h2 style={{ marginTop: 0 }}>{editingId ? "Edit Promoted Event" : "Promote New Event"}</h2>
        <form className="dash-form" onSubmit={onSubmit}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "1rem" }}>
            <label className="field">
              <span>Event Title</span>
              <input className="input" required minLength={2} maxLength={200} value={title} onChange={(e) => setTitle(e.target.value)} />
            </label>
            <label className="field">
              <span>URL Slug (optional)</span>
              <input className="input" maxLength={200} placeholder="auto-generated-from-title" value={slug} onChange={(e) => setSlug(e.target.value)} />
            </label>
            <label className="field">
              <span>Event Type</span>
              <select className="input" value={type} onChange={(e) => setType(e.target.value)}>
                {EVENT_TYPES.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </label>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: "1rem" }}>
            <label className="field">
              <span>Start Date</span>
              <input className="input" type="date" required value={date} onChange={(e) => setDate(e.target.value)} />
            </label>
            <label className="field">
              <span>End Date (optional)</span>
              <input className="input" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
            </label>
            <label className="field">
              <span>Time (HH:MM–HH:MM)</span>
              <input className="input" required value={time} onChange={(e) => setTime(e.target.value)} placeholder="10:00–12:00" />
            </label>
            <label className="field">
              <span>City</span>
              <input className="input" required minLength={2} maxLength={100} value={city} onChange={(e) => setCity(e.target.value)} placeholder="Budapest / Baku / Online" />
            </label>
            <label className="field">
              <span>Venue (optional)</span>
              <input className="input" maxLength={200} value={venue} onChange={(e) => setVenue(e.target.value)} />
            </label>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "1rem", alignItems: "end" }}>
            <label className="field">
              <span>Default Visual Preset</span>
              <select className="input" value={imageKey} onChange={(e) => setImageKey(e.target.value)}>
                {IMAGE_KEYS.map((k) => (
                  <option key={k} value={k}>{k}</option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>Upload Cover Photo (PNG/JPG/WEBP, max 5 MB)</span>
              <input
                key={fileKey}
                type="file"
                accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp"
                onChange={(e) => {
                  setImageFile(e.target.files?.[0] ?? null);
                  if (e.target.files?.[0]) setRemoveImage(false);
                }}
              />
            </label>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "1rem", flexWrap: "wrap" }}>
            <img
              src={activePreview}
              alt="Event cover preview"
              style={{ width: 120, height: 74, objectFit: "cover", borderRadius: "var(--radius)", border: "1px solid var(--color-border)" }}
            />
            {editingExistingCover && !imageFile && (
              <label className="check">
                <input type="checkbox" checked={removeImage} onChange={(e) => setRemoveImage(e.target.checked)} />
                <span>Remove uploaded cover photo</span>
              </label>
            )}
          </div>

          <label className="field">
            <span>Event Programme &amp; Details (separate paragraphs with a blank line)</span>
            <textarea
              className="input"
              rows={6}
              required
              placeholder={"Describe your agenda, speakers and who should attend...\n\nInclude registration instructions or partner contact details."}
              value={bodyText}
              onChange={(e) => setBodyText(e.target.value)}
            />
          </label>

          <div style={{ display: "flex", gap: "0.75rem" }}>
            <button type="submit" className="btn btn--primary btn--sm" disabled={busy}>
              {busy ? "Saving…" : editingId ? "Save Changes" : "Promote Event"}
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
              <th>My Promoted Events</th>
              <th>Type &amp; Schedule</th>
              <th>Visibility</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((ev) => {
              const thumb = ev.coverImageUrl || (IMG[ev.imageKey as ImgKey] ?? IMG.conference).src;
              const upcoming = isUpcoming({ date: ev.date, end: ev.end ?? undefined }, today);
              return (
                <tr key={ev.id}>
                  <td>
                    <div style={{ display: "flex", alignItems: "flex-start", gap: "0.75rem" }}>
                      <img
                        src={thumb}
                        alt=""
                        style={{ width: 72, height: 48, objectFit: "cover", borderRadius: "var(--radius)", border: "1px solid var(--color-border)", flexShrink: 0 }}
                      />
                      <div>
                        <strong>{ev.title}</strong>
                        <div style={{ marginTop: "0.2rem", fontSize: "0.85rem", color: "var(--color-text-muted)" }}>
                          {[ev.venue, ev.city].filter(Boolean).join(", ")} · /events/{ev.slug}
                          {ev.published && (
                            <>
                              {" · "}
                              <a href={`/events/${ev.slug}`} target="_blank" rel="noopener noreferrer">Open public page</a>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td style={{ whiteSpace: "nowrap" }}>
                    <span className="dash-badge">{ev.type}</span>{" "}
                    <span className="dash-badge">{upcoming ? "Upcoming" : "Past"}</span>
                    <div style={{ marginTop: "0.25rem", fontSize: "0.85rem", color: "var(--color-text-muted)" }}>
                      {formatDateRange(ev.date, ev.end ?? undefined)} · {ev.time}
                    </div>
                  </td>
                  <td>
                    <span className="dash-badge">{ev.published ? "Live on /events" : "Hidden by Admin"}</span>
                  </td>
                  <td style={{ whiteSpace: "nowrap" }}>
                    <button type="button" className="btn btn--secondary btn--sm" onClick={() => startEdit(ev)}>
                      Edit
                    </button>{" "}
                    <button type="button" className="btn btn--secondary btn--sm" onClick={() => onDelete(ev.id)}>
                      Delete
                    </button>
                  </td>
                </tr>
              );
            })}
            {!sorted.length && (
              <tr>
                <td colSpan={4}>You have not promoted any events yet.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
