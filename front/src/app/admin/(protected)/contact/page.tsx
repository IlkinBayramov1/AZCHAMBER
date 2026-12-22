import type { Metadata } from "next";
import ContactSettingsPage from "../../../../features/admin/ContactSettingsPage";

export const metadata: Metadata = { title: "Contact & Map | Admin" };

export default function AdminContactRoutePage() {
  return <ContactSettingsPage />;
}
