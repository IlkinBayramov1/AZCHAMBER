import type { Metadata } from "next";
import DocumentsPage from "../../../../features/admin/DocumentsPage";

export const metadata: Metadata = { title: "Reports & Policies | Admin" };

export default function AdminDocumentsRoutePage() {
  return <DocumentsPage />;
}
