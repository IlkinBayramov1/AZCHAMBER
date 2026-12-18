import { Suspense } from "react";
import type { Metadata } from "next";
import Insights from "../../../views/Insights/Insights";

export const metadata: Metadata = {
  title: "News & insights",
  description: "News, analysis and research on business between Hungary and Azerbaijan from AZCHAM.",
};

export default function InsightsPage() {
  return (
    <Suspense fallback={null}>
      <Insights />
    </Suspense>
  );
}
