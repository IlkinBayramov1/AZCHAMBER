import type { Metadata } from "next";
import NewsletterPage from "../../../../features/admin/NewsletterPage";

export const metadata: Metadata = { title: "Newsletter | Admin" };

export default function AdminNewsletterRoutePage() {
  return <NewsletterPage />;
}
