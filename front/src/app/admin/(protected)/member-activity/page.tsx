import type { Metadata } from "next";
import AdminMemberActivityPage from "../../../../features/admin/AdminMemberActivityPage";

export const metadata: Metadata = { title: "Member Tenders & Deals" };

export default function AdminMemberActivityRoutePage() {
  return <AdminMemberActivityPage />;
}
