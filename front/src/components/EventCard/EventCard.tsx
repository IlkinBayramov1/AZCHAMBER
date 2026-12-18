import { Link } from "react-router-dom";
import { href } from "../../app/routes";
import { IMG } from "../../data/images";
import type { ChamberEvent } from "../../data/events";
import { formatDateRange } from "../../utils";
import "../../pages/Insights/Insights.css";
import "./EventCard.css";

/** Event card used on the Events page and the home page: photo with a date badge, date and city, title.
    `heading` sets the title level so each page keeps a correct heading order. */
export default function EventCard({ e, i = 0, past, heading = "h2" }: {
  e: ChamberEvent;
  i?: number;
  past?: boolean;
  heading?: "h2" | "h3";
}) {
  const d = new Date(`${e.date}T00:00:00`);
  const Title = heading;
  return (
    <li className={`news-card event-card${past ? " is-past" : ""}`} style={{ ["--i" as string]: Math.min(i, 12) }}>
      <Link to={`${href("events")}/${e.slug}`}>
        <span className="news-card__media">
          <img src={IMG[e.image].src} alt="" loading="lazy" decoding="async" />
          <span className="event-card__badge" aria-hidden="true">
            <b>{d.getDate()}</b>
            <span>{d.toLocaleDateString("en-GB", { month: "short" })}</span>
          </span>
          <span className="event-card__type">{e.type}</span>
        </span>
        <time dateTime={e.date}>{formatDateRange(e.date, e.end)} · {e.city}</time>
        <Title>{e.title}</Title>
      </Link>
    </li>
  );
}
