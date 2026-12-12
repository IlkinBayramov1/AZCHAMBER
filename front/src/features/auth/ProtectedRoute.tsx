import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../../app/providers";
import type { UserRole } from "../../api/auth.api";

type Props = {
  allowedRoles: UserRole[];
  redirectTo: string;
};

export default function ProtectedRoute({ allowedRoles, redirectTo }: Props) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="dash-loading">
        <p>Checking session…</p>
      </div>
    );
  }

  if (!user || !allowedRoles.includes(user.role)) {
    return <Navigate to={redirectTo} replace />;
  }

  return <Outlet />;
}
