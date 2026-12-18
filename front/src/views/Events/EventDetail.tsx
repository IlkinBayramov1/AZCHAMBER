"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { href } from "../../app/routes";
import { IMG } from "../../data/images";
import { EVENTS, isUpcoming, mapApiEvent } from "../../data/events";
import type { ChamberEvent } from "../../data/events";
import { getPublicEvents } from "../../api/public.api";
import Icon from "../../components/ui/Icon";
import Share from "../../components/Share/Share";
import PageMeta from "../../components/ui/PageMeta";
import { formatDateRange } from "../../utils";
import NotFound from "../NotFound/NotFound";
import "../Insights/Article.css";
import "./Events.css";

/** Day of the month of the last Sunday of a month (month is 1–12). */
function lastSunday(year: number, month: number) {
  const last = new Date(Date.UTC(year, month, 0));
  return last.getUTCDate() - last.getUTCDay();
}

/** Hours ahead of UTC for an event's city on a given day.
    Baku: UTC+4 all year. Budapest, other Hungarian venues and Online events: Europe/Budapest,
    CET (UTC+1) in winter and CEST (UTC+2) from the last Sunday of March to the last Sunday of October. */
function utcOffset(e: ChamberEvent, day: string) {
  if (e.city === "Baku") return 4;
  const y = +day.slice(0, 4);
  const md = day.slice(5);
  const start = `03-${String(lastSunday(y, 3)).padStart(2, "0")}`;
  const end = `10-${String(lastSunday(y, 10)).padStart(2, "0")}`;
  return md >= start && md < end ? 2 : 1;
}

/** "(Baku time)" or "(Budapest time)". */
const timeZoneLabel = (e: ChamberEvent) => (e.city === "Baku" ? " (Baku time)" : " (Budapest time)");

/** Download an .ics file so the event can be added to any calendar app.
    Times are local to the event's city (see utcOffset) and are written in UTC. */
function downloadIcs(e: ChamberEvent) {
  const [from, to] = e.time.split(/[–-]/).map((t) => t.trim());
  const stamp = (day: string, hhmm: string) => {
    const [h, m] = hhmm.split(":").map(Number);
    const d = new Date(Date.UTC(+day.slice(0, 4), +day.slice(5, 7) - 1, +day.slice(8, 10), h - utcOffset(e, day), m));
    return d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  };
  const text = (s: string) => s.replace(/[\\,;]/g, (c) => `\\${c}`);
  const url = window.location.href.split("#")[0];
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//AZCHAM//Events//EN",
    "BEGIN:VEVENT",
    `UID:${e.slug}@azchamber`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "")}`,
    `DTSTART:${stamp(e.date, from)}`,
    `DTEND:${stamp(e.end ?? e.date, to ?? from)}`,
    `SUMMARY:${text(e.title)}`,
    `LOCATION:${text([e.venue, e.city].filter(Boolean).join(", "))}`,
    `URL:${url}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
  link.download = `${e.slug}.ics`;
  link.click();
  URL.revokeObjectURL(link.href);
}

export default function EventDetail({ slugOverride }: { slugOverride?: string }) {
  const params = useParams<{ slug?: string }>();
  const slug = slugOverride ?? params?.slug;
  const staticEvent = EVENTS.find((e) => e.slug === slug);
  const [dbEvent, setDbEvent] = useState<ChamberEvent | null>(null);
  const [checkedDb, setCheckedDb] = useState(() => !slug?.startsWith("db-"));

  useEffect(() => {
    if (staticEvent || !slug?.startsWith("db-")) return;
    getPublicEvents()
      .then((res) => {
        const match = res.events.map(mapApiEvent).find((e) => e.slug === slug) ?? null;
        setDbEvent(match);
      })
      .catch(() => undefined)
      .finally(() => setCheckedDb(true));
  }, [slug, staticEvent]);

  const event = staticEvent ?? dbEvent;
  if (!event && !checkedDb) return null;
  if (!event) return <NotFound />;
  const upcoming = isUpcoming(event);

  return (
    <article className="article">
      <PageMeta title={event.title} description={typeof event.body[0] === "string" ? event.body[0] : undefined} />
      <div className="article__inner">
        <h1>{event.title}</h1>

        <dl className="event-facts">
          <div><dt><Icon name="calendar" size={18} /><span className="visually-hidden">Date</span></dt><dd>{formatDateRange(event.date, event.end)}</dd></div>
          <div><dt><Icon name="clock" size={18} /><span className="visually-hidden">Time</span></dt><dd>{event.time}{timeZoneLabel(event)}</dd></div>
          <div><dt><Icon name="pin" size={18} /><span className="visually-hidden">Location</span></dt><dd>{[event.venue, event.city].filter(Boolean).join(", ")}</dd></div>
        </dl>

        {upcoming ? (
          <div className="event-actions">
            <Link
              className="btn btn--primary"
              href={`${href("contact")}?inquiry-type=${encodeURIComponent("Events & sponsorship")}#contact-form`}
            >
              Register
            </Link>
            <button type="button" className="btn btn--secondary" onClick={() => downloadIcs(event)}>
              <Icon name="calendar" size={18} />
              <span>Add to calendar</span>
            </button>
          </div>
        ) : (
          <p className="event-past">This event has taken place.</p>
        )}

        <figure className="article__hero">
          <img src={IMG[event.image].src} alt={IMG[event.image].alt} decoding="async" fetchPriority="high" />
        </figure>

        <div className="article__body">
          {event.body.map((block, i) =>
            typeof block === "string" ? (
              <p key={i}>{block}</p>
            ) : (
              <figure key={i}>
                <img src={IMG[block.img].src} alt={IMG[block.img].alt} loading="lazy" decoding="async" />
                {block.caption && <figcaption>{block.caption}</figcaption>}
              </figure>
            )
          )}
        </div>

        <Share title={event.title} heading="Share this event" />
      </div>
    </article>
  );
}
