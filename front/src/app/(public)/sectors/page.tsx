import { Suspense } from "react";
import type { Metadata } from "next";
import Sectors from "../../../views/Sectors/Sectors";

export const metadata: Metadata = {
  title: "Sectors",
  description: "Key economic sectors for cooperation between Hungary and Azerbaijan.",
};

export default function SectorsPage() {
  return (
    <Suspense fallback={null}>
      <Sectors />
    </Suspense>
  );
}
