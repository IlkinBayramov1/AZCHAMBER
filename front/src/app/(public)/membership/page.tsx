import { Suspense } from "react";
import type { Metadata } from "next";
import Membership from "../../../views/Membership/Membership";

export const metadata: Metadata = {
  title: "Membership",
  description: "Membership categories, benefits and how to join AZCHAM.",
};

export default function MembershipPage() {
  return (
    <Suspense fallback={null}>
      <Membership />
    </Suspense>
  );
}
