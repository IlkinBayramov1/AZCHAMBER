import type { Metadata } from "next";
import ServicesPage from "../../../../features/admin/ServicesPage";

export const metadata: Metadata = { title: "Services Directory | Admin" };

export default function AdminServicesRoutePage() {
  return <ServicesPage />;
}
