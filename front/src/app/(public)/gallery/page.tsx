import { Suspense } from "react";
import type { Metadata } from "next";
import Gallery from "../../../views/Gallery/Gallery";

export const metadata: Metadata = {
  title: "Gallery",
  description: "Photographs from AZCHAM events, conferences, trade missions and bilateral meetings in Budapest and Baku.",
};

export default function GalleryPage() {
  return (
    <Suspense fallback={null}>
      <Gallery />
    </Suspense>
  );
}
