import type { Metadata } from "next";
import SubmissionsPage from "../../../../features/admin/SubmissionsPage";

export const metadata: Metadata = { title: "Submissions | Admin" };

export default function AdminSubmissionsRoutePage() {
  return <SubmissionsPage />;
}
