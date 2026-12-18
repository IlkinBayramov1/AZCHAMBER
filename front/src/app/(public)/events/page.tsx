import { Suspense } from "react";
import type { Metadata } from "next";
import Events from "../../../views/Events/Events";

export const metadata: Metadata = {
  title: "Events",
  description: "Upcoming and past AZCHAM events in Budapest, Baku and online, with a calendar.",
};

export default function EventsPage() {
  return (
    <Suspense fallback={null}>
      <Events />
    </Suspense>
  );
}
