"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { getPublicGallery } from "../../api/public.api";
import type { PublicGalleryItem } from "../../api/public.api";
import GalleryLightbox, { resolveGalleryImageSrc } from "../../components/GalleryLightbox/GalleryLightbox";
import Icon from "../../components/ui/Icon";
import Select from "../../components/ui/Select";
import PageMeta from "../../components/ui/PageMeta";
import { formatDate } from "../../utils";
import "../Members/Members.css";
import "../Insights/Insights.css";
import "./Gallery.css";

const ALL = "All";
const GALLERY_CATEGORIES = ["Events", "Conferences", "Trade Missions", "Meetings", "Baku & Budapest"] as const;

export default function Gallery() {
  const router = useRouter();
  const pathname = usePathname() ?? "/gallery";
  const params = useSearchParams();
  const [items, setItems] = useState<PublicGalleryItem[] | null>(null);
  const [error, setError] = useState("");
  const [query, setQuery] = useState(params?.get("q") ?? "");
  const fromUrl = params?.get("category") ?? null;
  const [category, setCategory] = useState(
    fromUrl && GALLERY_CATEGORIES.some((c) => c === fromUrl) ? fromUrl : ALL
  );
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  useEffect(() => {
    setCategory(fromUrl && GALLERY_CATEGORIES.some((c) => c === fromUrl) ? fromUrl : ALL);
  }, [fromUrl]);

  useEffect(() => {
    let active = true;
    setError("");
    getPublicGallery()
      .then((res) => {
        if (active) setItems(res.items);
      })
      .catch(() => {
        if (active) {
          setItems([]);
          setError("Could not load gallery right now.");
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const pickCategory = (c: string) => {
    setCategory(c);
    setActiveIndex(null);
    const next = new URLSearchParams(params?.toString() ?? "");
    if (c === ALL) next.delete("category");
    else next.set("category", c);
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const list = useMemo(() => {
    if (!items) return [] as PublicGalleryItem[];
    const q = query.trim().toLowerCase();
    return items.filter(
      (it) =>
        (category === ALL || it.category === category)
        && (!q || `${it.title} ${it.location ?? ""} ${it.caption ?? ""}`.toLowerCase().includes(q))
    );
  }, [items, query, category]);

  return (
    <div className="page page--gallery">
      <PageMeta
        title="Gallery"
        description="Photographs from AZCHAM events, conferences, trade missions and bilateral meetings in Budapest and Baku."
      />
      <div className="wrap members">
        <div className="gallery-head">
          <h1>Photo gallery</h1>
          <p>Highlights from AZCHAM forums, bilateral meetings, trade missions and member events between Hungary and Azerbaijan.</p>
        </div>

        <div className="members-bar" role="search">
          <label className="members-search">
            <span className="visually-hidden">Search gallery</span>
            <Icon name="search" size={20} />
            <input
              type="search"
              className="input"
              placeholder="Search photos by title or city"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setActiveIndex(null);
              }}
            />
          </label>
          <Select
            className="members-filter"
            label="Filter by category"
            value={category}
            onChange={pickCategory}
            options={[{ value: ALL, label: "All categories" }, ...GALLERY_CATEGORIES]}
          />
        </div>

        <p className="visually-hidden" aria-live="polite">{list.length} photos shown</p>
        {error && <p className="members-empty" role="alert">{error}</p>}

        {items === null ? (
          <p className="members-empty">Loading gallery…</p>
        ) : list.length ? (
          <ul className="news-grid" key={category}>
            {list.map((it, i) => (
              <li key={it.id} className="news-card" style={{ ["--i" as string]: Math.min(i, 12) }}>
                <button type="button" className="gallery-card__btn" onClick={() => setActiveIndex(i)}>
                  <span className="news-card__media gallery-card__media">
                    <img src={resolveGalleryImageSrc(it)} alt={it.title} loading="lazy" decoding="async" />
                    <span className="gallery-card__cat">{it.category}</span>
                  </span>
                  <time dateTime={it.takenDate}>
                    {formatDate(it.takenDate)}{it.location ? ` · ${it.location}` : ""}
                  </time>
                  <h2>{it.title}</h2>
                  {it.caption && <p className="gallery-card__caption">{it.caption}</p>}
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="members-empty">No gallery photos found.</p>
        )}
      </div>

      <GalleryLightbox items={list} activeIndex={activeIndex} onChangeIndex={setActiveIndex} />
    </div>
  );
}
