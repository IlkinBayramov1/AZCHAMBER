import type { ReactNode } from "react";
import ProtectedRoute from "../../features/auth/ProtectedRoute";
import PortalLayout from "../../layouts/PortalLayout/PortalLayout";

export default function PortalGroupLayout({ children }: { children: ReactNode }) {
  return (
    <ProtectedRoute allowedRoles={["MEMBER", "ADMIN", "COUNTRY_ADMIN"]} redirectTo="/member-portal">
      <PortalLayout>{children}</PortalLayout>
    </ProtectedRoute>
  );
}
