import type { Metadata } from "next";
import CompanyProfile from "../../../features/member-portal/CompanyProfile";

export const metadata: Metadata = { title: "Company Profile" };

export default function PortalCompanyPage() {
  return <CompanyProfile />;
}
