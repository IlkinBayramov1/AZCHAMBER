"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { IMG } from "../../data/images";
import type { ImgKey } from "../../data/images";
import { href } from "../../app/routes";
import Icon from "../ui/Icon";
import type { IconName } from "../ui/Icon";
import "./HomeHero.css";

type Slide = {
  img: ImgKey;
  eyebrow: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaPath: string;
  ctaAnchor?: string;
};

const SLIDES: Slide[] = [
  {
    img: "hero1",
    eyebrow: "Azerbaijan Chamber of Commerce in Hungary",
    title: "CONNECTING HUNGARY & AZERBAIJAN",
    subtitle: "Introductions, market information and events for companies doing business between Budapest and Baku, in both directions.",
    ctaLabel: "Become a member",
    ctaPath: "apply",
  },
  {
    img: "skyline",
    eyebrow: "Investment and market entry",
    title: "INVESTING IN BOTH DIRECTIONS",
    subtitle: "Briefings and contacts for Hungarian investors looking at Azerbaijan, and for Azerbaijani companies setting up in Hungary and the EU.",
    ctaLabel: "Explore investment",
    ctaPath: "invest",
  },
  {
    img: "port",
    eyebrow: "Trade and logistics",
    title: "TRADE ALONG THE MIDDLE CORRIDOR",
    subtitle: "Help for exporters, importers and logistics firms moving goods between Central Europe and the Caspian.",
    ctaLabel: "Trade & export support",
    ctaPath: "trade",
  },
];

const QUICK_LINKS: [IconName, string, string, string, string?][] = [
  ["briefcase", "Membership", "Directory listing, introductions and member events", "membership"],
  ["chart", "Investment", "Market briefings, contacts and site visits in both countries", "invest"],
  ["ship", "Trade and export", "Partner search, trade documents and trade missions", "trade"],
  ["handshake", "Partnerships", "Work with associations, universities and institutions", "partners", "become-a-partner"],
  ["doc", "Business services", "Market research, B2B matchmaking and service providers", "services", "request-a-service"],
  ["map", "Doing business guides", "Company set-up, tax and customs in Hungary and Azerbaijan", "doing"],
  ["calendar", "Events and delegations", "Events in Budapest and Baku, and Budapest–Baku missions", "events"],
  ["book", "News and publications", "Market updates, sector notes and guides", "resources"],
];

export default function HomeHero() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % SLIDES.length);
    }, 7000);
    return () => window.clearInterval(timer);
  }, []);

  const current = SLIDES[index];

  return (
    <>
      <section className="hero-full" aria-label="Featured highlights">
        {SLIDES.map((slide, i) => (
          <img
            key={slide.title}
            className={`hero-full__bg ${i === index ? "is-active" : ""}`}
            src={IMG[slide.img].src}
            alt={IMG[slide.img].alt}
            loading={i === 0 ? "eager" : "lazy"}
            decoding="async"
            fetchPriority={i === 0 ? "high" : "auto"}
          />
        ))}

        <div className="hero-full__overlay" aria-hidden="true" />

        <div className="wrap hero-full__inner">
          <div className="hero-full__content">
            <p className="hero-full__kicker">{current.eyebrow}</p>
            <h1>{current.title}</h1>
            <p className="hero-full__sub">{current.subtitle}</p>
            <div className="hero-full__action">
              <Link
                href={href(current.ctaPath, current.ctaAnchor)}
                className="hero-full__btn"
              >
                {current.ctaLabel}
              </Link>
            </div>
          </div>
        </div>

        <div className="hero-full__dots" role="tablist" aria-label="Slide navigation">
          {SLIDES.map((slide, i) => (
            <button
              key={slide.title}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={`Slide ${i + 1}: ${slide.title}`}
              className={`hero-full__dot ${i === index ? "is-active" : ""}`}
              onClick={() => setIndex(i)}
            />
          ))}
        </div>
      </section>

      <section className="quick-dir" aria-labelledby="dir-title">
        <div className="wrap">
          <div className="quick-dir__head">
            <h2 id="dir-title">What we do</h2>
            <Link href={href("services")} className="link-arrow">
              <span>All services</span>
              <Icon name="arrow" size={16} />
            </Link>
          </div>

          <ul className="quick-dir__grid">
            {QUICK_LINKS.map(([icon, title, desc, path, anchor]) => (
              <li key={title}>
                <Link href={href(path, anchor)} className="quick-dir__item">
                  <span className="quick-dir__icon" aria-hidden="true">
                    <Icon name={icon} size={20} />
                  </span>
                  <div className="quick-dir__text">
                    <h3>{title}</h3>
                    <p>{desc}</p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}