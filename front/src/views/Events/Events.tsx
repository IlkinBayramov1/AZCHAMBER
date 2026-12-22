"use client";

import { useEffect, useMemo, useState } from "react";
import type { KeyboardEvent } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { EVENT_TYPES, isUpcoming, mapApiEvent, todayIso } from "../../data/events";
import type { ChamberEvent } from "../../data/events";
import { getPublicEvents } from "../../api/public.api";
import Icon from "../../components/ui/Icon";
import Select from "../../components/ui/Select";
import PageMeta from "../../components/ui/PageMeta";
import EventCalendar from "./EventCalendar";
import EventCard from "../../components/EventCard/EventCard";
import BlockView from "../../components/Blocks/Blocks";
import "../Members/Members.css";
import "../Insights/Insights.css";
import "./Events.css";

const ALL = "All";
const VIEWS = [
  { id: "upcoming", label: "Upcoming" },
  { id: "past", label: "Past" },
  { id: "calendar", label: "Calendar" },
] as const;
type View = (typeof VIEWS)[number]["id"];

export default function Events() {
  const router = useRouter();
  const pathname = usePathname() ?? "/events";
  const params = useSearchParams();
  const [events, setEvents] = useState<ChamberEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState(params?.get("q") ?? "");
  const typeParam = params?.get("type") ?? null;
  const viewParam = params?.get("view") ?? null;
  const [type, setType] = useState(typeParam && EVENT_TYPES.some((t) => t === typeParam) ? typeParam : ALL);
  const view: View = VIEWS.some((v) => v.id === viewParam) ? (viewParam as View) : "upcoming";

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    getPublicEvents()
      .then((res) => {
        if (active) setEvents(res.events.map(mapApiEvent));
      })
      .catch(() => {
        if (active) setError("Could not load events right now.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    setType(typeParam && EVENT_TYPES.some((t) => t === typeParam) ? typeParam : ALL);
  }, [typeParam]);

  const setParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(params?.toString() ?? "");
    if (value) next.set(key, value);
    else next.delete(key);
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };
  const pickType = (t: string) => {
    setType(t);
    setParam("type", t === ALL ? null : t);
  };
  const pickView = (v: View) => setParam("view", v === "upcoming" ? null : v);

  const today = todayIso();
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return events.filter(
      (e) =>
        (type === ALL || e.type === type)
        && (!q || `${e.title} ${e.city} ${e.venue ?? ""}`.toLowerCase().includes(q))
    );
  }, [events, query, type]);
  const upcoming = filtered.filter((e) => isUpcoming(e, today)).sort((a, b) => a.date.localeCompare(b.date));
  const past = filtered.filter((e) => !isUpcoming(e, today)).sort((a, b) => b.date.localeCompare(a.date));
  const count = (v: View) => (v === "upcoming" ? upcoming.length : v === "past" ? past.length : null);

  // Tabs: arrow keys move between them
  const onTabKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const dir = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    const next = VIEWS[(i + dir + VIEWS.length) % VIEWS.length].id;
    pickView(next);
    document.getElementById(`events-tab-${next}`)?.focus();
  };

  const list = view === "upcoming" ? upcoming : past;

  return (
    <div className="page page--events">
      <PageMeta title="Events" description="Upcoming and past AZCHAM events in Budapest, Baku and online, with a calendar." />
      <div className="wrap members">
        <h1 className="visually-hidden">Events</h1>

        <div className="members-bar" role="search">
          <label className="members-search">
            <span className="visually-hidden">Search events</span>
            <Icon name="search" size={20} />
            <input
              type="search"
              className="input"
              placeholder="Search events"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
          <Select
            className="members-filter"
            label="Filter by type"
            value={type}
            onChange={pickType}
            options={[{ value: ALL, label: "All types" }, ...EVENT_TYPES]}
          />
        </div>

        <div className="events-tabs" role="tablist" aria-label="Show">
          {VIEWS.map((v, i) => (
            <button
              key={v.id}
              id={`events-tab-${v.id}`}
              type="button"
              role="tab"
              aria-selected={view === v.id}
              aria-controls="events-panel"
              tabIndex={view === v.id ? 0 : -1}
              className={view === v.id ? "is-active" : ""}
              onClick={() => pickView(v.id)}
              onKeyDown={(e) => onTabKey(e, i)}
            >
              {v.id === "calendar" && <Icon name="calendar" size={18} />}
              <span>{v.label}</span>
              {count(v.id) !== null && <span className="events-tabs__count">{count(v.id)}</span>}
            </button>
          ))}
        </div>

        <div id="events-panel" role="tabpanel" aria-labelledby={`events-tab-${view}`}>
          {error && <p className="members-empty" role="alert">{error}</p>}
          {loading ? (
            <p className="members-empty">Loading events…</p>
          ) : view === "calendar" ? (
            <EventCalendar events={filtered} />
          ) : list.length ? (
            <ul className="news-grid" key={`${view}|${type}`}>
              {list.map((e, i) => <EventCard key={e.slug} e={e} i={i} past={view === "past"} />)}
            </ul>
          ) : (
            <p className="members-empty">
              {view === "upcoming" ? "No upcoming events found." : "No past events found."}
            </p>
          )}
        </div>
      </div>
      <BlockView b={{ t: "accordion", tone: "grey", h: "Event questions", faqPage: "events", items: [] }} />
    </div>
  );
}
