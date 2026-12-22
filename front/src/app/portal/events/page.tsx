import type { Metadata } from "next";
import PortalEventsPage from "../../../features/member-portal/PortalEventsPage";

export const metadata: Metadata = { title: "Promote Events" };

export default function PortalEventsRoutePage() {
  return <PortalEventsPage />;
}
