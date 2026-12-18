import { Suspense } from "react";
import type { Metadata } from "next";
import Trade from "../../../views/Trade/Trade";

export const metadata: Metadata = {
  title: "Business & trade",
  description: "Partners, procedures and routes for trade between Hungary and Azerbaijan.",
};

export default function TradePage() {
  return (
    <Suspense fallback={null}>
      <Trade />
    </Suspense>
  );
}
