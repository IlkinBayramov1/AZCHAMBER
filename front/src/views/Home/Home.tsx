"use client";

import { useEffect, useRef, useState } from "react";
import type { FormEvent, PointerEvent as ReactPointerEvent, ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { href } from "../../app/routes";
import { IMG } from "../../data/images";
import Icon from "../../components/ui/Icon";
import type { IconName } from "../../components/ui/Icon";
import EventCard from "../../components/EventCard/EventCard";
import GalleryLightbox, { resolveGalleryImageSrc } from "../../components/GalleryLightbox/GalleryLightbox";
import PageMeta from "../../components/ui/PageMeta";
import { isUpcoming, mapApiEvent } from "../../data/events";
import type { ChamberEvent } from "../../data/events";
import { CORRIDORS, FAQ, TASKS } from "./homeContent";
import type { Target } from "./homeContent";
import { getPublicEvents, getPublicFaqs, getPublicGallery, getPublicPartners } from "../../api/public.api";
import type { PublicGalleryItem, PublicPartnerItem } from "../../api/public.api";
import { formatDate } from "../../utils";
import "../Gallery/Gallery.css";
import "./Home.css";

const to = ([key, anchor]: Target) => href(key, anchor);

/* ---------- Shared section frame ---------- */
function Section({
  id, title, intro, action, tone = "white", children,
}: {
  id: string;
  title: string;
  intro?: string;
  action?: ReactNode;
  tone?: "white" | "mist";
  children: ReactNode;
}) {
  return (
    <section id={id} className={`section${tone === "mist" ? " section--mist" : ""}`} aria-labelledby={`${id}-title`}>
      <div className="wrap">
        <div className="section__head">
          <div>
            <h2 id={`${id}-title`} className="section__title">{title}</h2>
            {intro && <p className="section__intro">{intro}</p>}
          </div>
          {action && <div className="section__action">{action}</div>}
        </div>
        {children}
      </div>
    </section>
  );
}

function MoreLink({ to: target, children }: { to: string; children: ReactNode }) {
  return (
    <Link href={target}>
      <span>{children}</span>
      <Icon name="arrow" size={16} />
    </Link>
  );
}

/* ---------- 1. Hero: full-bleed photo with navy overlay ---------- */
function Hero() {
  const router = useRouter();
  const [q, setQ] = useState("");
  const onSearch = (e: FormEvent) => {
    e.preventDefault();
    const term = q.trim();
    router.push(term ? `${href("resources")}?q=${encodeURIComponent(term)}` : href("resources"));
  };

  return (
    <section className="hero" aria-labelledby="hero-title">
      <img className="hero__bg" src={IMG.hero1.src} alt="" fetchPriority="high" decoding="async" />
      <div className="hero__overlay" aria-hidden="true" />
      <div className="wrap hero__inner">
        <div className="hero__copy">
          <h1 id="hero-title">Business connections between Hungary and Azerbaijan</h1>
          <p className="hero__lead">
            AZCHAM is an independent business association based in Budapest. We help Hungarian and Azerbaijani
            companies find partners in each other's markets, trade in both directions and invest with reliable information.
          </p>
          <div className="btn-row hero__actions">
            <Link href={href("apply")} className="btn btn--light btn--lg">
              Apply for membership
            </Link>
            <Link href={href("/contact?inquiry-type=Business%20services", "contact-form")} className="btn btn--outline-light btn--lg">
              Request a service
            </Link>
          </div>

          <form className="hero__search" role="search" onSubmit={onSearch}>
            <label htmlFor="hero-search" className="hero__search-label">
              Search guides, services and sector information
            </label>
            <div className="hero__search-row">
              <input
                id="hero-search"
                type="search"
                className="input"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="For example: company registration in Hungary"
              />
              <button type="submit" className="btn btn--accent">
                <Icon name="search" size={18} />
                Search
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}

/* ---------- 2. Top tasks ---------- */
function Tasks() {
  return (
    <Section
      id="how-we-can-help"
      title="How we can help"
      intro="Choose what you need to do. Each link goes to the matching service or guide."
    >
      <ul className="home-tasks">
        {TASKS.map((t) => (
          <li key={t.title}>
            <Link href={to(t.to)} className="home-task">
              <span className="home-task__icon" aria-hidden="true">
                <Icon name={t.icon} size={22} />
              </span>
              <span className="home-task__title">{t.title}</span>
              <span className="home-task__text">{t.text}</span>
              <Icon name="arrow" size={18} className="home-task__arrow" />
            </Link>
          </li>
        ))}
      </ul>
    </Section>
  );
}

/* ---------- 3. Who we are: copy and what we do on the left, photo with office card on the right ---------- */
const ABOUT_POINTS: { icon: IconName; title: string; text: string }[] = [
  { icon: "handshake", title: "Introductions", text: "We put members in touch with partners, buyers and suppliers in the other country." },
  { icon: "chart", title: "Market information", text: "Briefings and practical notes on doing business in Hungary and Azerbaijan." },
  { icon: "calendar", title: "Events and trade missions", text: "Meetings in Budapest, some in Baku and online, and missions between the two capitals." },
  { icon: "shield", title: "Representation", text: "We raise members' common issues with the relevant institutions." },
];

function About() {
  return (
    <section id="who-we-are" className="section section--mist home-about" aria-labelledby="who-we-are-title">
      <div className="wrap home-about__grid">
        <div className="home-about__copy">
          <h2 id="who-we-are-title" className="section__title">Who we are</h2>
          <p className="home-about__lead">
            AZCHAM is the Azerbaijan Chamber of Commerce in Hungary: a non-profit, membership-based business
            association registered in Hungary, with an office in Budapest.
          </p>
          <p className="home-about__text">
            Our members are Hungarian companies working with Azerbaijan, Azerbaijani companies entering Hungary and the
            EU, and companies, professionals and institutions with ties to both countries.
          </p>
          <ul className="home-about__points">
            {ABOUT_POINTS.map((p) => (
              <li key={p.title}>
                <span className="home-about__icon" aria-hidden="true"><Icon name={p.icon} size={20} /></span>
                <span>
                  <strong>{p.title}</strong>
                  <span>{p.text}</span>
                </span>
              </li>
            ))}
          </ul>
          <div className="home-about__actions">
            <Link href={href("about")} className="btn btn--primary">About AZCHAM</Link>
            <MoreLink to={href("membership")}>Membership</MoreLink>
          </div>
        </div>
        <figure className="home-about__media">
          <img src={IMG.conference.src} alt={IMG.conference.alt} loading="lazy" decoding="async" />
          <figcaption className="home-about__card">
            <span className="home-about__card-icon" aria-hidden="true"><Icon name="pin" size={20} /></span>
            <span>
              <strong>Budapest, Hungary</strong>
              <span>Independent business association. Not a government body.</span>
            </span>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}

/* ---------- 4. Why Azerbaijan ---------- */
function Hub() {
  return (
    <Section
      id="why-azerbaijan"
      title="Where we work"
      intro="Hungary and Azerbaijan signed a strategic partnership declaration in 2014, and there are direct flights between Budapest and Baku. These are the main directions of our work."
      action={<MoreLink to={href("invest")}>Investment information</MoreLink>}
    >
      <div className="home-hub">
        <img src={IMG.port.src} alt={IMG.port.alt} className="home-hub__img" loading="lazy" />
        <ul className="home-corridors">
          {CORRIDORS.map((c) => (
            <li key={c.name}>
              <span className="tag">{c.kind}</span>
              <h3>{c.name}</h3>
              <p>{c.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
}

/* ---------- Member logos: drifting strip under the hero, with previous/next buttons ----------
   One position (x, in px) drives everything:
   - it drifts left at DRIFT px/s, pausing while the strip is hovered, focused, dragged or off screen;
   - Previous/Next glide it by exactly one logo, snapping to logo edges, and rapid clicks queue up;
   - dragging or swiping moves it directly, then it settles on the nearest logo;
   - the list is rendered twice and x wraps at one list's width, so the loop never shows a seam.
   After any manual move, the drift waits RESUME_MS before starting again. */
const DRIFT = 28;
const GLIDE_MS = 480;
const RESUME_MS = 2500;

function PartnerLogo({ p, hidden, onFocus }: { p: PublicPartnerItem; hidden?: boolean; onFocus?: (el: HTMLElement) => void }) {
  return (
    <li className="home-logo">
      <Link
        href={href("partners", "our-partners")}
        tabIndex={hidden ? -1 : undefined}
        onFocus={(e) => onFocus?.(e.currentTarget)}
        draggable={false}
      >
        {p.logoUrl ? (
          <img src={p.logoUrl} alt={hidden ? "" : p.name} loading="lazy" decoding="async" draggable={false} />
        ) : (
          <span className="home-logo__badge">
            <Icon name="handshake" size={18} />
            <span>{p.name}</span>
          </span>
        )}
      </Link>
    </li>
  );
}

type Glide = { from: number; to: number; start: number; dur: number };

function PartnerLogos() {
  const [partners, setPartners] = useState<PublicPartnerItem[]>([]);

  useEffect(() => {
    let active = true;
    getPublicPartners()
      .then((res) => {
        if (active) setPartners(res.partners);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  if (!partners.length) return null;
  return <PartnerLogosStrip partners={partners} />;
}

function PartnerLogosStrip({ partners }: { partners: PublicPartnerItem[] }) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const [looping, setLooping] = useState(true);
  const s = useRef({
    x: 0, setW: 0, step: 0,
    hover: false, focus: false, visible: true, reduce: false,
    holdUntil: 0,
    glide: null as Glide | null,
    drag: null as null | { id: number; startX: number; startOffset: number; moved: boolean },
    suppressClick: false,
  }).current;

  useEffect(() => {
    const track = trackRef.current;
    const list = listRef.current;
    const viewport = viewportRef.current;
    if (!track || !list || !viewport) return;

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onMq = () => { s.reduce = mq.matches; };
    onMq();
    mq.addEventListener("change", onMq);

    const measure = () => {
      s.setW = list.offsetWidth; // includes the trailing gap, so two lists tile exactly
      const first = list.firstElementChild as HTMLElement | null;
      const gap = parseFloat(getComputedStyle(list).columnGap) || 0;
      s.step = first ? first.offsetWidth + gap : 0;
      const canLoop = s.setW > viewport.clientWidth;
      setLooping(canLoop);
      if (!canLoop) {
        s.x = 0;
        track.style.transform = "translate3d(0px, 0, 0)";
      }
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(list);
    ro.observe(viewport);

    const io = new IntersectionObserver(([e]) => { s.visible = e.isIntersecting; });
    io.observe(viewport);

    let last = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const dt = Math.min(now - last, 250); // cap the jump after a paused or background tab
      last = now;
      if (s.setW > viewport.clientWidth) {
        if (s.glide) {
          const t = s.glide.dur ? Math.min((now - s.glide.start) / s.glide.dur, 1) : 1;
          const ease = 1 - Math.pow(1 - t, 3);
          s.x = s.glide.from + (s.glide.to - s.glide.from) * ease;
          if (t >= 1) s.glide = null;
        } else if (!s.drag && !s.hover && !s.focus && s.visible && !s.reduce && now >= s.holdUntil) {
          s.x += (DRIFT * dt) / 1000;
        }
        // Wrap into [0, setW) and shift any glide by the same amount, so it continues smoothly.
        if (s.setW > 0 && (s.x >= s.setW || s.x < 0)) {
          const shift = s.x >= s.setW ? -s.setW : s.setW;
          s.x += shift;
          if (s.glide) { s.glide.from += shift; s.glide.to += shift; }
          if (s.drag) s.drag.startOffset += shift;
        }
        track.style.transform = `translate3d(${-s.x}px, 0, 0)`;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      mq.removeEventListener("change", onMq);
    };
  }, [s, partners.length]);

  const glideTo = (to: number) => {
    const now = performance.now();
    s.glide = { from: s.x, to, start: now, dur: s.reduce ? 0 : GLIDE_MS };
    s.holdUntil = now + (s.reduce ? 0 : GLIDE_MS) + RESUME_MS;
  };

  /** Move one logo; measured from where a running glide is heading, so quick clicks add up. */
  const move = (dir: 1 | -1) => {
    if (!s.step) return;
    const base = s.glide ? s.glide.to : s.x;
    const target = dir > 0
      ? (Math.floor(base / s.step + 0.001) + 1) * s.step
      : (Math.ceil(base / s.step - 0.001) - 1) * s.step;
    glideTo(target);
  };

  /** Keyboard focus on a logo outside the visible area brings it into view. */
  const reveal = (el: HTMLElement) => {
    const viewport = viewportRef.current;
    if (!viewport || !s.step) return;
    const li = el.parentElement as HTMLElement;
    const left = li.offsetLeft - s.x;
    if (left < 0 || left + li.offsetWidth > viewport.clientWidth) glideTo(Math.round(li.offsetLeft / s.step) * s.step);
  };

  const onPointerDown = (e: ReactPointerEvent) => {
    if (e.button !== 0) return;
    s.glide = null;
    s.drag = { id: e.pointerId, startX: e.clientX, startOffset: s.x, moved: false };
  };
  const onPointerMove = (e: ReactPointerEvent) => {
    const d = s.drag;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.startX;
    if (!d.moved && Math.abs(dx) > 6) {
      d.moved = true;
      viewportRef.current?.setPointerCapture(e.pointerId);
    }
    if (d.moved) s.x = d.startOffset - dx;
  };
  const onPointerEnd = (e: ReactPointerEvent) => {
    const d = s.drag;
    if (!d || d.id !== e.pointerId) return;
    s.drag = null;
    if (d.moved) {
      s.suppressClick = true; // the drag ends with a click on a logo; ignore it
      if (s.step) glideTo(Math.round(s.x / s.step) * s.step);
    }
  };

  return (
    <section className={`home-logos${looping ? "" : " is-static"}`} aria-label="Our partners">
      {looping && (
        <button type="button" className="home-logos__nav home-logos__nav--prev" onClick={() => move(-1)} aria-controls="partner-logos" aria-label="Previous partners">
          <Icon name="prev" size={20} />
        </button>
      )}
      <div
        ref={viewportRef}
        className="home-logos__viewport"
        onMouseEnter={() => { s.hover = true; }}
        onMouseLeave={() => { s.hover = false; }}
        onFocus={() => { s.focus = true; }}
        onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) s.focus = false; }}
        onPointerDown={looping ? onPointerDown : undefined}
        onPointerMove={looping ? onPointerMove : undefined}
        onPointerUp={looping ? onPointerEnd : undefined}
        onPointerCancel={looping ? onPointerEnd : undefined}
        onClickCapture={(e) => {
          if (s.suppressClick) { e.preventDefault(); e.stopPropagation(); s.suppressClick = false; }
        }}
      >
        <div ref={trackRef} id="partner-logos" className="home-logos__track">
          <ul ref={listRef} className="home-logos__list">
            {partners.map((p) => <PartnerLogo key={p.id} p={p} onFocus={reveal} />)}
          </ul>
          {looping && (
            <ul className="home-logos__list" aria-hidden="true">
              {partners.map((p) => <PartnerLogo key={p.id} p={p} hidden />)}
            </ul>
          )}
        </div>
      </div>
      {looping && (
        <button type="button" className="home-logos__nav home-logos__nav--next" onClick={() => move(1)} aria-controls="partner-logos" aria-label="Next partners">
          <Icon name="next" size={20} />
        </button>
      )}
    </section>
  );
}

function Events() {
  const [featuredEvents, setFeaturedEvents] = useState<ChamberEvent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getPublicEvents()
      .then((res) => {
        if (!active) return;
        const mapped = res.events.map(mapApiEvent);
        const upcoming = mapped
          .filter((e) => isUpcoming(e))
          .sort((a, b) => a.date.localeCompare(b.date));
        let featured = upcoming.slice(0, 3);
        if (featured.length < 3) {
          const pastRecent = mapped
            .filter((e) => !isUpcoming(e))
            .sort((a, b) => b.date.localeCompare(a.date))
            .slice(0, 3 - featured.length);
          featured = [...featured, ...pastRecent];
        }
        setFeaturedEvents(featured);
      })
      .catch(() => {
        if (active) setFeaturedEvents([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <Section
      tone="mist"
      id="events"
      title="Events and updates"
      intro="Events in Budapest, Baku and online. Open an event for the programme and registration."
      action={<MoreLink to={href("events")}>All events</MoreLink>}
    >
      {loading ? (
        <p className="home-events__empty">Loading events…</p>
      ) : featuredEvents.length > 0 ? (
        <ul className="news-grid home-events__grid">
          {featuredEvents.map((e, i) => (
            <EventCard key={e.slug} e={e} i={i} past={!isUpcoming(e)} heading="h3" />
          ))}
        </ul>
      ) : (
        <p className="home-events__empty">New events will be announced here. See past events on the Events page.</p>
      )}
      <nav className="home-events__more" aria-label="More events">
        <Link href={href("events")}><Icon name="clock" size={18} /><span>Upcoming events</span></Link>
        <Link href={`${href("events")}?view=past`}><Icon name="book" size={18} /><span>Past events</span></Link>
        <Link href={`${href("events")}?view=calendar`}><Icon name="calendar" size={18} /><span>Event calendar</span></Link>
      </nav>
    </Section>
  );
}

/* ---------- 7. Gallery showcase ---------- */
function GallerySection() {
  const [photos, setPhotos] = useState<PublicGalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    getPublicGallery()
      .then((res) => {
        if (active) setPhotos(res.items.slice(0, 6));
      })
      .catch(() => {
        if (active) setPhotos([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <Section
      id="gallery"
      title="Gallery"
      intro="Moments from AZCHAM forums, bilateral meetings and trade missions between Hungary and Azerbaijan."
      action={<MoreLink to={href("gallery")}>All photos</MoreLink>}
    >
      {loading ? (
        <p className="home-events__empty">Loading gallery…</p>
      ) : photos.length > 0 ? (
        <ul className="news-grid home-gallery__grid">
          {photos.map((it, i) => (
            <li key={it.id} className="news-card" style={{ ["--i" as string]: Math.min(i, 12) }}>
              <button type="button" className="gallery-card__btn" onClick={() => setActiveIndex(i)}>
                <span className="news-card__media gallery-card__media">
                  <img src={resolveGalleryImageSrc(it)} alt={it.title} loading="lazy" decoding="async" />
                  <span className="gallery-card__cat">{it.category}</span>
                </span>
                <time dateTime={it.takenDate}>
                  {formatDate(it.takenDate)}{it.location ? ` · ${it.location}` : ""}
                </time>
                <h3>{it.title}</h3>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="home-events__empty">Gallery photographs added by AZCHAM will appear here.</p>
      )}
      <GalleryLightbox items={photos} activeIndex={activeIndex} onChangeIndex={setActiveIndex} />
    </Section>
  );
}

/* ---------- 8. FAQ (native disclosure) ---------- */
function Faq() {
  const [faqs, setFaqs] = useState<[string, string][]>(FAQ);

  useEffect(() => {
    let active = true;
    getPublicFaqs("home")
      .then((res) => {
        if (!active) return;
        setFaqs(res.faqs.map((f) => [f.question, f.answer]));
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  if (!faqs.length) return null;

  return (
    <section id="faq" className="section section--mist" aria-labelledby="faq-title">
      <div className="wrap home-faq">
        <div>
          <h2 id="faq-title" className="section__title">Frequently asked questions</h2>
          <p className="section__intro">
            Can't find an answer? <Link href={href("contact")}>Contact us</Link>.
          </p>
        </div>
        <div className="home-faq__list">
          {faqs.map(([q, a], idx) => (
            <details key={`${q}-${idx}`} className="home-faq__item">
              <summary>
                <span>{q}</span>
                <span className="home-faq__icon" aria-hidden="true" />
              </summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <div className="home">
      <PageMeta />
      <Hero />
      <PartnerLogos />
      <Tasks />
      <About />
      <Hub />
      <Events />
      <GallerySection />
      <Faq />
    </div>
  );
}
