import { Suspense } from "react";
import type { Metadata } from "next";
import Invest from "../../../views/Invest/Invest";

export const metadata: Metadata = {
  title: "Investment",
  description: "Investment briefings, sectors and contacts in Hungary and Azerbaijan.",
};

export default function InvestPage() {
  return (
    <Suspense fallback={null}>
      <Invest />
    </Suspense>
  );
}
