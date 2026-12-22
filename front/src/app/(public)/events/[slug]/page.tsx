import type { Metadata } from "next";
import { slugToTitle } from "../../../../utils/richBody";
import EventDetail from "../../../../views/Events/EventDetail";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return {
    title: slugToTitle(slug, "Event"),
  };
}

export default async function EventDetailPage({ params }: Props) {
  const { slug } = await params;
  return <EventDetail slugOverride={slug} />;
}
