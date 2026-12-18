import type { Metadata } from "next";
import EventsPage from "../../../../features/admin/EventsPage";

export const metadata: Metadata = { title: "Events | Admin" };

export default function AdminEventsRoutePage() {
  return <EventsPage />;
}
