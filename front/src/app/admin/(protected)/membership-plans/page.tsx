import type { Metadata } from "next";
import MembershipPlansPage from "../../../../features/admin/MembershipPlansPage";

export const metadata: Metadata = { title: "Membership Plans | Admin" };

export default function AdminMembershipPlansRoutePage() {
  return <MembershipPlansPage />;
}
