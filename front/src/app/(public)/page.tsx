import { Suspense } from "react";
import type { Metadata } from "next";
import Home from "../../views/Home/Home";
import { SITE } from "../site";

export const metadata: Metadata = {
  title: `${SITE.name} | ${SITE.fullName}`,
  description: SITE.defaultDescription,
};

export default function HomePage() {
  return (
    <Suspense fallback={null}>
      <Home />
    </Suspense>
  );
}
