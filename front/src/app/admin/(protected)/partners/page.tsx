import type { Metadata } from "next";
import PartnersPage from "../../../../features/admin/PartnersPage";

export const metadata: Metadata = { title: "Partners | Admin" };

export default function AdminPartnersRoutePage() {
  return <PartnersPage />;
}
