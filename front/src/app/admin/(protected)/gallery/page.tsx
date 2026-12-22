import type { Metadata } from "next";
import GalleryPage from "../../../../features/admin/GalleryPage";

export const metadata: Metadata = { title: "Gallery | Admin" };

export default function AdminGalleryRoutePage() {
  return <GalleryPage />;
}
