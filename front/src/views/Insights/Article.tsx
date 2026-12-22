"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { IMG } from "../../data/images";
import type { ImgKey } from "../../data/images";
import { getPublicInsightBySlug } from "../../api/public.api";
import type { PublicInsightItem } from "../../api/public.api";
import Share from "../../components/Share/Share";
import PageMeta from "../../components/ui/PageMeta";
import { formatDate } from "../../utils";
import NotFound from "../NotFound/NotFound";
import "./Article.css";

export default function Article({ slugOverride }: { slugOverride?: string }) {
  const params = useParams<{ slug?: string }>();
  const slug = slugOverride ?? params?.slug ?? "";
  const [article, setArticle] = useState<PublicInsightItem | null | undefined>(undefined);

  useEffect(() => {
    if (!slug) {
      setArticle(null);
      return;
    }
    let active = true;
    setArticle(undefined);
    getPublicInsightBySlug(slug)
      .then((res) => {
        if (active) setArticle(res.article);
      })
      .catch(() => {
        if (active) setArticle(null);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  if (article === undefined) {
    return (
      <article className="article">
        <div className="article__inner">
          <p>Loading article…</p>
        </div>
      </article>
    );
  }

  if (!article) return <NotFound />;

  const heroPreset = IMG[article.imageKey as ImgKey] ?? IMG.conference;
  const heroSrc = article.coverImageUrl || heroPreset.src;
  const heroAlt = article.coverImageUrl ? article.title : heroPreset.alt;

  return (
    <article className="article">
      <PageMeta title={article.title} description={typeof article.body[0] === "string" ? article.body[0] : undefined} />
      <div className="article__inner">
        <h1>{article.title}</h1>
        <p style={{ margin: "0 0 1.25rem", color: "var(--color-text-muted)", fontSize: "0.95rem" }}>
          <time dateTime={article.date}>{formatDate(article.date)}</time>
          {article.authorName && (
            <>
              {" · "}
              <span>Published by <strong>{article.authorName}</strong></span>
            </>
          )}
        </p>

        <figure className="article__hero">
          <img src={heroSrc} alt={heroAlt} decoding="async" fetchPriority="high" />
        </figure>

        <div className="article__body">
          {article.body.map((block, i) => {
            if (typeof block === "string") {
              return <p key={i}>{block}</p>;
            }
            const inlineImg = IMG[block.img as ImgKey];
            if (!inlineImg) return null;
            return (
              <figure key={i}>
                <img src={inlineImg.src} alt={inlineImg.alt} loading="lazy" decoding="async" />
                {block.caption && <figcaption>{block.caption}</figcaption>}
              </figure>
            );
          })}
        </div>

        <Share title={article.title} />
      </div>
    </article>
  );
}
