import type { Metadata } from "next";
import InsightsPage from "../../../../features/admin/InsightsPage";

export const metadata: Metadata = { title: "News & Insights | Admin" };

export default function AdminInsightsRoutePage() {
  return <InsightsPage />;
}
