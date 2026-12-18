import { Suspense } from "react";
import type { Metadata } from "next";
import Contact from "../../../views/Contact/Contact";

export const metadata: Metadata = {
  title: "Contact",
  description: "Contact the AZCHAM secretariat in Budapest.",
};

export default function ContactPage() {
  return (
    <Suspense fallback={null}>
      <Contact />
    </Suspense>
  );
}
