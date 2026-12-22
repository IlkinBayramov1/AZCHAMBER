import Link from "next/link";
import { href } from "../../app/routes";
import { IMG } from "../../data/images";
import type { ImgKey } from "../../data/images";
import type { ChamberEvent } from "../../data/events";
import { formatDateRange } from "../../utils";
import "../../views/Insights/Insights.css";
import "./EventCard.css";

/** Event card used on the Events page and the home page: photo with a date badge, date and city, title.
    `heading` sets the title level so each page keeps a correct heading order. */
export default function EventCard({ e, i = 0, past, heading = "h2" }: {
  e: ChamberEvent;
  i?: number;
  past?: boolean;
  heading?: "h2" | "h3";
}) {
  const [y, m, day] = e.date.split("-").map(Number);
  const d = new Date(Date.UTC(y || 2026, (m || 1) - 1, day || 1));
  const fallbackImg = IMG[e.image as ImgKey] ?? IMG.conference;
  const Title = heading;
  return (
    <li className={`news-card event-card${past ? " is-past" : ""}`} style={{ ["--i" as string]: Math.min(i, 12) }}>
      <Link href={`${href("events")}/${e.slug}`}>
        <span className="news-card__media">
          <img src={e.coverImageUrl || fallbackImg.src} alt="" loading="lazy" decoding="async" />
          <span className="event-card__badge" aria-hidden="true">
            <b>{d.getUTCDate()}</b>
            <span>{d.toLocaleDateString("en-GB", { month: "short", timeZone: "UTC" })}</span>
          </span>
          <span className="event-card__type">{e.type}</span>
        </span>
        <time dateTime={e.date}>{formatDateRange(e.date, e.end)} · {e.city}</time>
        <Title>{e.title}</Title>
      </Link>
    </li>
  );
}
