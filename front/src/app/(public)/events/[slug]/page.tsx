import type { Metadata } from "next";
import { EVENTS } from "../../../../data/events";
import EventDetail from "../../../../views/Events/EventDetail";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const ev = EVENTS.find((e) => e.slug === slug);
  return {
    title: ev?.title ?? "Event",
    description: ev && typeof ev.body[0] === "string" ? ev.body[0] : undefined,
  };
}

export default async function EventDetailPage({ params }: Props) {
  const { slug } = await params;
  return <EventDetail slugOverride={slug} />;
}
