import type { Metadata } from "next";
import PortalTendersPage from "../../../features/member-portal/PortalTendersPage";

export const metadata: Metadata = { title: "Tenders & Partner Requests" };

export default function PortalTendersRoutePage() {
  return <PortalTendersPage />;
}
