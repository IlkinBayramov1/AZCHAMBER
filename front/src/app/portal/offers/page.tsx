import type { Metadata } from "next";
import PortalOffersPage from "../../../features/member-portal/PortalOffersPage";

export const metadata: Metadata = { title: "Member Exclusive Deals" };

export default function PortalOffersRoutePage() {
  return <PortalOffersPage />;
}
