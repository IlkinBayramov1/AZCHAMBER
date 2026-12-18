"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { href } from "../../app/routes";
import { IMG } from "../../data/images";
import { ARTICLES, ARTICLE_CATEGORIES } from "../../data/articles";
import Icon from "../../components/ui/Icon";
import Select from "../../components/ui/Select";
import PageMeta from "../../components/ui/PageMeta";
import { formatDate } from "../../utils";
import "../Members/Members.css";
import "./Insights.css";

const ALL = "All";
const NEWEST_FIRST = [...ARTICLES].sort((a, b) => b.date.localeCompare(a.date));

export default function Insights() {
  const router = useRouter();
  const pathname = usePathname() ?? "/insights";
  const params = useSearchParams();
  const [query, setQuery] = useState(params?.get("q") ?? "");
  const fromUrl = params?.get("category") ?? null;
  const [category, setCategory] = useState(
    fromUrl && ARTICLE_CATEGORIES.some((c) => c === fromUrl) ? fromUrl : ALL
  );

  // Follow the address when it changes while this page is open (e.g. a menu link).
  useEffect(() => {
    setCategory(fromUrl && ARTICLE_CATEGORIES.some((c) => c === fromUrl) ? fromUrl : ALL);
  }, [fromUrl]);

  const pickCategory = (c: string) => {
    setCategory(c);
    const next = new URLSearchParams(params?.toString() ?? "");
    if (c === ALL) next.delete("category");
    else next.set("category", c);
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return NEWEST_FIRST.filter(
      (a) => (category === ALL || a.category === category) && (!q || a.title.toLowerCase().includes(q))
    );
  }, [query, category]);

  return (
    <div className="page page--insights">
      <PageMeta title="News & insights" description="News, analysis and research on business between Hungary and Azerbaijan from AZCHAM." />
      <div className="wrap members">
        <h1 className="visually-hidden">News and articles</h1>

        <div className="members-bar" role="search">
          <label className="members-search">
            <span className="visually-hidden">Search news and articles</span>
            <Icon name="search" size={20} />
            <input
              type="search"
              className="input"
              placeholder="Search news and articles"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
          <Select
            className="members-filter"
            label="Filter by type"
            value={category}
            onChange={pickCategory}
            options={[{ value: ALL, label: "All types" }, ...ARTICLE_CATEGORIES]}
          />
        </div>

        <p className="visually-hidden" aria-live="polite">{list.length} articles shown</p>

        {list.length ? (
          <ul className="news-grid" key={category}>
            {list.map((a, i) => (
              <li key={a.slug} className="news-card" style={{ ["--i" as string]: Math.min(i, 12) }}>
                <Link href={`${href("insights")}/${a.slug}`}>
                  <span className="news-card__media">
                    <img src={IMG[a.image].src} alt="" loading="lazy" decoding="async" />
                  </span>
                  <time dateTime={a.date}>{formatDate(a.date)}</time>
                  <h2>{a.title}</h2>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="members-empty">No articles found.</p>
        )}
      </div>
    </div>
  );
}
