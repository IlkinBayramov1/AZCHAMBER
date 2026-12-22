import type { Metadata } from "next";
import PortalInsightsPage from "../../../features/member-portal/PortalInsightsPage";

export const metadata: Metadata = { title: "Publish News" };

export default function PortalInsightsRoutePage() {
  return <PortalInsightsPage />;
}
