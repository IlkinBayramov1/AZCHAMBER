import type { ReactNode } from "react";
import ProtectedRoute from "../../../features/auth/ProtectedRoute";
import AdminLayout from "../../../layouts/AdminLayout/AdminLayout";

export default function AdminProtectedLayout({ children }: { children: ReactNode }) {
  return (
    <ProtectedRoute allowedRoles={["ADMIN", "COUNTRY_ADMIN"]} redirectTo="/admin/login">
      <AdminLayout>{children}</AdminLayout>
    </ProtectedRoute>
  );
}
