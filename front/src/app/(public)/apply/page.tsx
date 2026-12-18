import { Suspense } from "react";
import type { Metadata } from "next";
import Apply from "../../../views/Apply/Apply";

export const metadata: Metadata = {
  title: "Apply for membership",
  description: "Online membership application for AZCHAM, the Azerbaijan Chamber of Commerce in Hungary.",
};

export default function ApplyPage() {
  return (
    <Suspense fallback={null}>
      <Apply />
    </Suspense>
  );
}
