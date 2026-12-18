import type { Metadata } from "next";
import AdminLoginPage from "../../../features/auth/AdminLoginPage";

export const metadata: Metadata = { title: "Admin Sign In" };

export default function AdminLoginRoutePage() {
  return <AdminLoginPage />;
}
