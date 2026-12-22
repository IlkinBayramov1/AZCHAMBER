"use client";

import { useEffect, useMemo, useState } from "react";
import {
  createAdminEvent,
  deleteAdminEvent,
  getAdminEvents,
  updateAdminEvent,
} from "../../api/admin.api";
import type { EventItem } from "../../api/admin.api";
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

const ALL = "all";
const IMAGE_KEYS = Object.keys(IMG) as ImgKey[];

export default function EventsPage() {
  const today = todayIso();
  const [events, setEvents] = useState<EventItem[]>([]);
  const [filterType, setFilterType] = useState<string>(ALL);
  const [query, setQuery] = useState("");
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
  const [published, setPublished] = useState(true);
  const [removeImage, setRemoveImage] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [fileKey, setFileKey] = useState(0);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    getAdminEvents()
      .then((res) => setEvents(res.events))
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load events."));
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

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return events
      .filter((ev) => (filterType === ALL || ev.type === filterType) && (!q || `${ev.title} ${ev.city} ${ev.slug}`.toLowerCase().includes(q)))
      .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));
  }, [events, filterType, query]);

  const resetForm = (nextType = filterType === ALL ? EVENT_TYPES[0] : filterType) => {
    setEditingId(null);
    setEditingExistingCover(null);
    setTitle("");
    setSlug("");
    setType(nextType);
    setDate(today);
    setEndDate("");
    setTime("10:00–12:00");
    setCity("Budapest");
    setVenue("");
    setImageKey("conference");
    setBodyText("");
    setPublished(true);
    setRemoveImage(false);
    setImageFile(null);
    setFileKey((k) => k + 1);
  };

  const startEdit = (ev: EventItem) => {
    setError("");
    setNotice("");
    setEditingId(ev.id);
    setEditingExistingCover(ev.coverImageUrl ?? null);
    setTitle(ev.title);
    setSlug(ev.slug);
    setType(EVENT_TYPES.includes(ev.type as typeof EVENT_TYPES[number]) ? ev.type : EVENT_TYPES[0]);
    setDate(ev.date || today);
    setEndDate(ev.end ?? "");
    setTime(ev.time || "10:00–12:00");
    setCity(ev.city || "Budapest");
    setVenue(ev.venue ?? "");
    setImageKey(ev.imageKey in IMG ? ev.imageKey : "conference");
    setBodyText(richBodyToText(ev.body));
    setPublished(ev.published);
    setRemoveImage(false);
    setImageFile(null);
    setFileKey((k) => k + 1);
  };

  const onImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError("");
    const picked = e.target.files?.[0] ?? null;
    if (!picked) {
      setImageFile(null);
      return;
    }
    const validationError = validateCoverImage(picked);
    if (validationError) {
      setError(validationError);
      setImageFile(null);
      setFileKey((k) => k + 1);
      return;
    }
    setRemoveImage(false);
    setImageFile(picked);
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setNotice("");

    const bodyJson = textToRichBodyJson(bodyText);
    if (bodyJson === "[]") {
      setError("Please write at least one paragraph describing the event.");
      return;
    }
    if (endDate && endDate < date) {
      setError("Event end date cannot be earlier than start date.");
      return;
    }

    setBusy(true);
    try {
      const fd = buildEventFormData({
        title,
        slug,
        type,
        date,
        end: endDate || null,
        time,
        city,
        venue,
        imageKey,
        bodyJson,
        published,
        removeImage,
        image: imageFile,
      });

      if (editingId) {
        const res = await updateAdminEvent(editingId, fd);
        setEvents((prev) => prev.map((ev) => (ev.id === editingId ? res.event : ev)));
        setNotice(`Event "${res.event.title}" updated.`);
        resetForm(res.event.type);
      } else {
        const res = await createAdminEvent(fd);
        setEvents((prev) => [res.event, ...prev]);
        setNotice(`Event "${res.event.title}" published.`);
        resetForm(res.event.type);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save event.");
    } finally {
      setBusy(false);
    }
  };

  const togglePublished = async (ev: EventItem) => {
    setError("");
    try {
      const fd = buildEventFormData({
        title: ev.title,
        slug: ev.slug,
        type: ev.type,
        date: ev.date,
        end: ev.end,
        time: ev.time,
        city: ev.city,
        venue: ev.venue,
        imageKey: ev.imageKey,
        bodyJson: JSON.stringify(ev.body),
        published: !ev.published,
      });
      const res = await updateAdminEvent(ev.id, fd);
      setEvents((prev) => prev.map((item) => (item.id === ev.id ? res.event : item)));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update event status.");
    }
  };

  const onDelete = async (id: string) => {
    setError("");
    setNotice("");
    try {
      await deleteAdminEvent(id);
      setEvents((prev) => prev.filter((ev) => ev.id !== id));
      if (editingId === id) resetForm();
      setNotice("Event deleted.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete event.");
    }
  };

  const presetImgSrc = (IMG[imageKey as ImgKey] ?? IMG.conference).src;
  const activePreviewUrl = imagePreview || (!removeImage && editingExistingCover ? editingExistingCover : presetImgSrc);

  return (
    <div>
      <div className="dash-head">
        <h1>Events (/events)</h1>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem" }}>
          <input
            type="search"
            aria-label="Search events"
            placeholder="Search title, city or slug…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{ padding: "0.5rem 0.75rem", border: "1px solid var(--color-border-strong)", borderRadius: "var(--radius)" }}
          />
          <select
            aria-label="Filter by event type"
            value={filterType}
            onChange={(e) => {
              const next = e.target.value;
              setFilterType(next);
              if (!editingId && next !== ALL) setType(next);
            }}
            style={{ padding: "0.5rem 0.75rem", border: "1px solid var(--color-border-strong)", borderRadius: "var(--radius)" }}
          >
            <option value={ALL}>All types ({events.length})</option>
            {EVENT_TYPES.map((t) => (
              <option key={t} value={t}>
                {t} ({events.filter((ev) => ev.type === t).length})
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && <p className="dash-error" style={{ marginBottom: "1rem" }}>{error}</p>}
      {notice && <p className="dash-ok" style={{ marginBottom: "1rem" }}>{notice}</p>}

      <div className="dash-card" style={{ marginBottom: "1.5rem" }}>
        <h2>{editingId ? "Edit Event" : "Publish New Event"}</h2>
        <form className="dash-form" onSubmit={onSubmit}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem" }}>
            <label className="field" style={{ flex: "2 1 260px" }}>
              <span>Event Title</span>
              <input
                className="input"
                required
                minLength={2}
                maxLength={200}
                placeholder="e.g. AZCHAM annual business forum"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </label>
            <label className="field" style={{ flex: "1 1 180px" }}>
              <span>URL Slug (optional)</span>
              <input
                className="input"
                maxLength={200}
                placeholder="Auto-generated if blank"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
              />
            </label>
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem" }}>
            <label className="field" style={{ flex: "1 1 150px" }}>
              <span>Event Type</span>
              <select className="input" value={type} onChange={(e) => setType(e.target.value)}>
                {EVENT_TYPES.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </label>
            <label className="field" style={{ flex: "1 1 150px" }}>
              <span>Start Date</span>
              <input className="input" type="date" required value={date} onChange={(e) => setDate(e.target.value)} />
            </label>
            <label className="field" style={{ flex: "1 1 150px" }}>
              <span>End Date (optional)</span>
              <input className="input" type="date" value={endDate} min={date} onChange={(e) => setEndDate(e.target.value)} />
            </label>
            <label className="field" style={{ flex: "1 1 140px" }}>
              <span>Time (HH:MM–HH:MM)</span>
              <input
                className="input"
                required
                maxLength={40}
                placeholder="09:30–17:00"
                value={time}
                onChange={(e) => setTime(e.target.value)}
              />
            </label>
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem" }}>
            <label className="field" style={{ flex: "1 1 160px" }}>
              <span>City / Online</span>
              <input
                className="input"
                required
                minLength={2}
                maxLength={100}
                placeholder="Budapest, Baku or Online"
                value={city}
                onChange={(e) => setCity(e.target.value)}
              />
            </label>
            <label className="field" style={{ flex: "2 1 240px" }}>
              <span>Venue (optional)</span>
              <input
                className="input"
                maxLength={200}
                placeholder="e.g. Venue to be confirmed"
                value={venue}
                onChange={(e) => setVenue(e.target.value)}
              />
            </label>
            <label className="field" style={{ flex: "1 1 160px" }}>
              <span>Fallback Photo Preset</span>
              <select className="input" value={imageKey} onChange={(e) => setImageKey(e.target.value)}>
                {IMAGE_KEYS.map((k) => (
                  <option key={k} value={k}>{k}</option>
                ))}
              </select>
            </label>
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "1rem" }}>
            <label className="field" style={{ flex: "1 1 260px" }}>
              <span>{editingId ? "Upload Custom Cover Image (optional replacement)" : "Custom Cover Image (optional)"}</span>
              <input
                key={fileKey}
                type="file"
                className="input input--file"
                accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp"
                onChange={onImageChange}
              />
              <span className="field__hint">PNG, JPG or WEBP up to 5 MB. If omitted, the selected preset cover image is used.</span>
            </label>
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
              <img
                src={activePreviewUrl}
                alt="Event cover preview"
                style={{ width: 96, height: 60, objectFit: "cover", border: "1px solid var(--color-border)", borderRadius: "var(--radius)" }}
              />
              {editingExistingCover && !imagePreview && (
                <label className="check" style={{ margin: 0 }}>
                  <input type="checkbox" checked={removeImage} onChange={(e) => setRemoveImage(e.target.checked)} />
                  <span>Use preset instead</span>
                </label>
              )}
            </div>
          </div>

          <label className="field">
            <span>Event Programme &amp; Description (separate paragraphs with a blank line; use [image:key|caption] for inline photos)</span>
            <textarea
              className="input"
              rows={7}
              required
              placeholder={"First paragraph describing the event...\n\n[image:stage|Main plenary hall]\n\nSecond paragraph..."}
              value={bodyText}
              onChange={(e) => setBodyText(e.target.value)}
            />
          </label>

          <label className="check">
            <input type="checkbox" checked={published} onChange={(e) => setPublished(e.target.checked)} />
            <span>Published (visible on /events and homepage)</span>
          </label>

          <div style={{ display: "flex", gap: "0.75rem" }}>
            <button type="submit" className="btn btn--primary btn--sm" disabled={busy}>
              {busy ? "Saving…" : editingId ? "Save Changes" : "Publish Event"}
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
              <th>Event</th>
              <th>Type &amp; Schedule</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((ev) => {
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
                        {ev.authorName && (
                          <div style={{ marginTop: "0.2rem" }}>
                            <span className="dash-badge">Member: {ev.authorName}</span>
                          </div>
                        )}
                        <div style={{ marginTop: "0.2rem", fontSize: "0.85rem", color: "var(--color-text-muted)" }}>
                          {[ev.venue, ev.city].filter(Boolean).join(", ")} · /events/{ev.slug}
                          {ev.published && (
                            <>
                              {" · "}
                              <a href={`/events/${ev.slug}`} target="_blank" rel="noopener noreferrer">Open event</a>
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
                    <button type="button" className="btn btn--secondary btn--sm" onClick={() => togglePublished(ev)}>
                      {ev.published ? "Published" : "Hidden"}
                    </button>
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
            {!visible.length && <tr><td colSpan={4}>No events found.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
