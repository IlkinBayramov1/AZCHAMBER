import { Suspense } from "react";
import type { Metadata } from "next";
import About from "../../../views/About/About";

export const metadata: Metadata = {
  title: "About us",
  description: "About AZCHAM, the Azerbaijan Chamber of Commerce in Hungary.",
};

export default function AboutPage() {
  return (
    <Suspense fallback={null}>
      <About />
    </Suspense>
  );
}
