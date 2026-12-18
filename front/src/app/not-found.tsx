import type { Metadata } from "next";
import PublicLayout from "../layouts/PublicLayout/PublicLayout";
import NotFound from "../views/NotFound/NotFound";

export const metadata: Metadata = {
  title: "Page not found",
};

export default function NotFoundPage() {
  return (
    <PublicLayout>
      <NotFound />
    </PublicLayout>
  );
}
