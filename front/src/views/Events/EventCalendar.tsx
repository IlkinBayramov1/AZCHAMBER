"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import Link from "next/link";
import { href } from "../../app/routes";
import { isUpcoming, todayIso } from "../../data/events";
import type { ChamberEvent } from "../../data/events";
import Icon from "../../components/ui/Icon";

/* Month calendar with an agenda panel.
   - Days are a 7-column grid starting on Monday; multi-day events appear on every day they run.
   - Selecting a day lists its events in the panel; with no day selected, the panel lists the month.
   - Keyboard: one day is focusable at a time; arrow keys move by day/week (crossing months),
     Page Up/Down change month, Home/End jump to the start/end of the week, Enter selects. */

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const pad = (n: number) => String(n).padStart(2, "0");
const iso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const fromIso = (s: string) => {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
};
const addDays = (s: string, n: number) => {
  const d = fromIso(s);
  d.setDate(d.getDate() + n);
  return iso(d);
};
const addMonths = (s: string, n: number) => {
  const d = fromIso(s);
  const day = d.getDate();
  d.setDate(1);
  d.setMonth(d.getMonth() + n);
  const last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  d.setDate(Math.min(day, last));
  return iso(d);
};
const monthLabel = (s: string) => fromIso(s).toLocaleDateString("en-GB", { month: "long", year: "numeric" });
const dayLabel = (s: string) => fromIso(s).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
const shortDay = (s: string) => fromIso(s).toLocaleDateString("en-GB", { day: "numeric", month: "short" });

/** Every day (ISO) an event runs on. */
const daysOf = (e: ChamberEvent) => {
  const out: string[] = [];
  for (let d = e.date; d <= (e.end ?? e.date); d = addDays(d, 1)) out.push(d);
  return out;
};

export default function EventCalendar({ events }: { events: ChamberEvent[] }) {
  const today = todayIso();
  const [focusDay, setFocusDay] = useState(today); // the day that can take keyboard focus; also sets the month
  const [selected, setSelected] = useState<string | null>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const moveFocus = useRef(false);

  const month = focusDay.slice(0, 7);
  const byDay = useMemo(() => {
    const map = new Map<string, ChamberEvent[]>();
    for (const e of events) for (const d of daysOf(e)) map.set(d, [...(map.get(d) ?? []), e]);
    return map;
  }, [events]);

  // 7-column grid: from the Monday on/before the 1st to the Sunday on/after the last day
  const cells = useMemo(() => {
    const first = `${month}-01`;
    const lead = (fromIso(first).getDay() + 6) % 7;
    const start = addDays(first, -lead);
    const lastDay = iso(new Date(fromIso(first).getFullYear(), fromIso(first).getMonth() + 1, 0));
    const trail = 6 - ((fromIso(lastDay).getDay() + 6) % 7);
    const end = addDays(lastDay, trail);
    const out: string[] = [];
    for (let d = start; d <= end; d = addDays(d, 1)) out.push(d);
    return out;
  }, [month]);

  // After keyboard navigation, move real focus to the new day
  useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    gridRef.current?.querySelector<HTMLButtonElement>(`[data-day="${focusDay}"]`)?.focus();
  }, [focusDay]);

  const monthEvents = useMemo(
    () => events.filter((e) => daysOf(e).some((d) => d.startsWith(month))).sort((a, b) => a.date.localeCompare(b.date)),
    [events, month]
  );
  const listed = selected ? byDay.get(selected) ?? [] : monthEvents;

  const goMonth = (n: number) => {
    setSelected(null);
    setFocusDay(addMonths(focusDay, n));
  };
  const goToday = () => {
    setFocusDay(today);
    setSelected(today);
  };

  const onKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    const weekday = (fromIso(focusDay).getDay() + 6) % 7;
    const moves: Record<string, () => string> = {
      ArrowLeft: () => addDays(focusDay, -1),
      ArrowRight: () => addDays(focusDay, 1),
      ArrowUp: () => addDays(focusDay, -7),
      ArrowDown: () => addDays(focusDay, 7),
      Home: () => addDays(focusDay, -weekday),
      End: () => addDays(focusDay, 6 - weekday),
      PageUp: () => addMonths(focusDay, -1),
      PageDown: () => addMonths(focusDay, 1),
    };
    const next = moves[e.key];
    if (!next) return;
    e.preventDefault();
    moveFocus.current = true;
    setFocusDay(next());
  };

  return (
    <div className="cal">
      <div className="cal__month">
        <div className="cal__bar">
          <h2 className="cal__title" aria-live="polite">{monthLabel(`${month}-01`)}</h2>
          <div className="cal__controls">
            <button type="button" className="cal__today" onClick={goToday}>Today</button>
            <button type="button" className="cal__nav" onClick={() => goMonth(-1)} aria-label="Previous month">
              <Icon name="prev" size={18} />
            </button>
            <button type="button" className="cal__nav" onClick={() => goMonth(1)} aria-label="Next month">
              <Icon name="next" size={18} />
            </button>
          </div>
        </div>

        <div className="cal__grid" ref={gridRef} role="grid" aria-label={`Events in ${monthLabel(`${month}-01`)}`}>
          <div className="cal__row cal__row--head" role="row">
            {WEEKDAYS.map((w) => (
              <span key={w} role="columnheader" className="cal__weekday">{w}</span>
            ))}
          </div>
          {Array.from({ length: cells.length / 7 }, (_, r) => (
            <div className="cal__row" role="row" key={r}>
              {cells.slice(r * 7, r * 7 + 7).map((d) => {
                const dayEvents = byDay.get(d) ?? [];
                const outside = !d.startsWith(month);
                const n = dayEvents.length;
                return (
                  <div role="gridcell" key={d} aria-selected={selected === d}>
                    <button
                      type="button"
                      data-day={d}
                      tabIndex={d === focusDay ? 0 : -1}
                      className={[
                        "cal__day",
                        outside && "is-outside",
                        d === today && "is-today",
                        selected === d && "is-selected",
                        n > 0 && "has-events",
                      ].filter(Boolean).join(" ")}
                      aria-label={`${dayLabel(d)}${n ? `, ${n} event${n > 1 ? "s" : ""}` : ""}${d === today ? ", today" : ""}`}
                      aria-pressed={selected === d}
                      onClick={() => {
                        setFocusDay(d);
                        setSelected(selected === d ? null : d);
                      }}
                      onKeyDown={onKey}
                    >
                      <span className="cal__num">{Number(d.slice(8))}</span>
                      {n > 0 && (
                        <span className="cal__chips" aria-hidden="true">
                          {dayEvents.slice(0, 2).map((ev) => (
                            <span key={ev.slug} className={`cal__chip${isUpcoming(ev, today) ? "" : " is-past"}`}>
                              {ev.title}
                            </span>
                          ))}
                          {n > 2 && <span className="cal__more">+{n - 2} more</span>}
                        </span>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
        <p className="cal__legend">
          <span><i className="cal__key" /> Upcoming</span>
          <span><i className="cal__key is-past" /> Past</span>
        </p>
      </div>

      <aside className="cal__agenda" aria-live="polite">
        <div className="cal__agenda-head">
          <h3>{selected ? dayLabel(selected) : `All events in ${monthLabel(`${month}-01`)}`}</h3>
          {selected && (
            <button type="button" className="cal__clear" onClick={() => setSelected(null)}>Show whole month</button>
          )}
        </div>
        {listed.length ? (
          <ul className="cal__list">
            {listed.map((e) => (
              <li key={e.slug}>
                <Link href={`${href("events")}/${e.slug}`} className={isUpcoming(e, today) ? "" : "is-past"}>
                  <span className="cal__date" aria-hidden="true">
                    <b>{Number(e.date.slice(8))}</b>
                    <span>{fromIso(e.date).toLocaleDateString("en-GB", { month: "short" })}</span>
                  </span>
                  <span className="cal__info">
                    <span className="cal__name">{e.title}</span>
                    <span className="cal__meta">
                      {e.end ? `${shortDay(e.date)}–${shortDay(e.end)} · ` : ""}{e.time} · {e.city}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="cal__empty">{selected ? "No events on this day." : "No events this month."}</p>
        )}
      </aside>
    </div>
  );
}
