import { Suspense } from "react";
import type { Metadata } from "next";
import Resources from "../../../views/Resources/Resources";

export const metadata: Metadata = {
  title: "Resources",
  description: "Guides, reports, templates and publications from AZCHAM.",
};

export default function ResourcesPage() {
  return (
    <Suspense fallback={null}>
      <Resources />
    </Suspense>
  );
}
