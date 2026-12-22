import type { Metadata } from "next";
import FaqsPage from "../../../../features/admin/FaqsPage";

export const metadata: Metadata = { title: "FAQ Management | Admin" };

export default function AdminFaqsRoutePage() {
  return <FaqsPage />;
}
