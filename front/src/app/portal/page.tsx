import type { Metadata } from "next";
import PortalDashboard from "../../features/member-portal/PortalDashboard";

export const metadata: Metadata = { title: "Member Dashboard" };

export default function PortalHomePage() {
  return <PortalDashboard />;
}
