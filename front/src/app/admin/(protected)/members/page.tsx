import type { Metadata } from "next";
import MembersPage from "../../../../features/admin/MembersPage";

export const metadata: Metadata = { title: "Companies | Admin" };

export default function AdminMembersRoutePage() {
  return <MembersPage />;
}
