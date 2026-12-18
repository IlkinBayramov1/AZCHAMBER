import { Suspense } from "react";
import type { Metadata } from "next";
import Partnerships from "../../../views/Partnerships/Partnerships";

export const metadata: Metadata = {
  title: "Partnerships",
  description: "Institutional, chamber and strategic partnerships with AZCHAM.",
};

export default function PartnershipsPage() {
  return (
    <Suspense fallback={null}>
      <Partnerships />
    </Suspense>
  );
}
