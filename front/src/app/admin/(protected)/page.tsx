import type { Metadata } from "next";
import AdminDashboard from "../../../features/admin/AdminDashboard";

export const metadata: Metadata = { title: "Admin Console" };

export default function AdminHomePage() {
  return <AdminDashboard />;
}
