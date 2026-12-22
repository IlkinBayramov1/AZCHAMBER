import { Suspense } from "react";
import type { Metadata } from "next";
import MemberPortal from "../../views/MemberPortal/MemberPortal";

export const metadata: Metadata = {
  title: "Member login",
  description: "Sign in to the AZCHAM Member Portal.",
};

export default function MemberLoginPage() {
  return (
    <Suspense fallback={null}>
      <MemberPortal />
    </Suspense>
  );
}
