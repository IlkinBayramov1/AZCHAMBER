"use client";

import { useParams } from "next/navigation";
import { IMG } from "../../data/images";
import { ARTICLES } from "../../data/articles";
import Share from "../../components/Share/Share";
import PageMeta from "../../components/ui/PageMeta";
import { formatDate } from "../../utils";
import NotFound from "../NotFound/NotFound";
import "./Article.css";

export default function Article({ slugOverride }: { slugOverride?: string }) {
  const params = useParams<{ slug?: string }>();
  const slug = slugOverride ?? params?.slug;
  const article = ARTICLES.find((a) => a.slug === slug);

  if (!article) return <NotFound />;

  return (
    <article className="article">
      <PageMeta title={article.title} description={typeof article.body[0] === "string" ? article.body[0] : undefined} />
      <div className="article__inner">
        <h1>{article.title}</h1>
        <time dateTime={article.date}>{formatDate(article.date)}</time>

        <figure className="article__hero">
          <img src={IMG[article.image].src} alt={IMG[article.image].alt} decoding="async" fetchPriority="high" />
        </figure>

        <div className="article__body">
          {article.body.map((block, i) =>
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

        <Share title={article.title} />
      </div>
    </article>
  );
}
