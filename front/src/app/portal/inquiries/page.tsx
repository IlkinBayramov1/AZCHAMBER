import type { Metadata } from "next";
import PortalInquiriesPage from "../../../features/member-portal/PortalInquiriesPage";

export const metadata: Metadata = { title: "Inquiry to AZCHAM Admin" };

export default function PortalInquiriesRoutePage() {
  return <PortalInquiriesPage />;
}
