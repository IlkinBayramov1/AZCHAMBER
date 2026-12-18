import type { Metadata } from "next";
import { ARTICLES } from "../../../../data/articles";
import Article from "../../../../views/Insights/Article";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const article = ARTICLES.find((a) => a.slug === slug);
  return {
    title: article?.title ?? "Article",
    description: article && typeof article.body[0] === "string" ? article.body[0] : undefined,
  };
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  return <Article slugOverride={slug} />;
}
