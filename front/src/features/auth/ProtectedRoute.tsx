"use client";

import { useEffect } from "react";
import type { ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../../app/providers";
import type { UserRole } from "../../api/auth.api";

type Props = {
  allowedRoles: UserRole[];
  redirectTo: string;
  children: ReactNode;
};

export default function ProtectedRoute({ allowedRoles, redirectTo, children }: Props) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && (!user || !allowedRoles.includes(user.role))) {
      router.replace(redirectTo);
    }
  }, [loading, user, allowedRoles, redirectTo, router]);

  if (loading || !user || !allowedRoles.includes(user.role)) {
    return (
      <div className="dash-loading">
        <p>Checking session…</p>
      </div>
    );
  }

  return <>{children}</>;
}
