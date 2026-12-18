"use client";

import { useEffect, useState } from "react";
import { createAdminEvent, deleteAdminEvent, getAdminEvents } from "../../api/admin.api";
import type { EventItem } from "../../api/admin.api";

export default function EventsPage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Forums");
  const [summary, setSummary] = useState("");
  const [location, setLocation] = useState("Budapest");
  const [error, setError] = useState("");

  useEffect(() => {
    getAdminEvents()
      .then(res => setEvents(res.events))
      .catch(err => setError(err instanceof Error ? err.message : "Failed to load events."));
  }, []);

  const onCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      const res = await createAdminEvent({ title, category, summary, location });
      setEvents(prev => [res.event, ...prev]);
      setTitle("");
      setSummary("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create event.");
    }
  };

  const onDelete = async (id: string) => {
    try {
      await deleteAdminEvent(id);
      setEvents(prev => prev.filter(e => e.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete event.");
    }
  };

  return (
    <div>
      <div className="dash-head"><h1>Events Management</h1></div>
      {error && <p className="dash-error">{error}</p>}
      <div className="dash-card" style={{ marginBottom: "1.5rem" }}>
        <h2>Add New Event</h2>
        <form className="dash-form" onSubmit={onCreate}>
          <label className="field"><span>Title</span><input required value={title} onChange={e => setTitle(e.target.value)} /></label>
          <label className="field">
            <span>Category</span>
            <select value={category} onChange={e => setCategory(e.target.value)}>
              <option>Forums</option><option>Networking</option><option>Training</option><option>Delegations</option>
            </select>
          </label>
          <label className="field"><span>Location</span><input value={location} onChange={e => setLocation(e.target.value)} /></label>
          <label className="field"><span>Summary</span><textarea rows={3} required value={summary} onChange={e => setSummary(e.target.value)} /></label>
          <div><button type="submit" className="btn btn--primary btn--sm">Publish Event</button></div>
        </form>
      </div>

      <div className="dash-table-wrap">
        <table className="dash-table">
          <thead><tr><th>Title</th><th>Category</th><th>Location</th><th>Action</th></tr></thead>
          <tbody>
            {events.map(ev => (
              <tr key={ev.id}>
                <td><strong>{ev.title}</strong></td>
                <td><span className="dash-badge">{ev.category}</span></td>
                <td>{ev.location || "—"}</td>
                <td><button type="button" className="btn btn--secondary btn--sm" onClick={() => onDelete(ev.id)}>Delete</button></td>
              </tr>
            ))}
            {!events.length && <tr><td colSpan={4}>No events published yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
