import { Suspense } from "react";
import type { Metadata } from "next";
import Services from "../../../views/Services/Services";

export const metadata: Metadata = {
  title: "Services",
  description: "Business consulting, market research, matchmaking, trade and investment services.",
};

export default function ServicesPage() {
  return (
    <Suspense fallback={null}>
      <Services />
    </Suspense>
  );
}
