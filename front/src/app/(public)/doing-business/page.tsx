import { Suspense } from "react";
import type { Metadata } from "next";
import DoingBusiness from "../../../views/DoingBusiness/DoingBusiness";

export const metadata: Metadata = {
  title: "Doing business",
  description: "Company set-up, taxation, banking and customs guides for Hungary and Azerbaijan.",
};

export default function DoingBusinessPage() {
  return (
    <Suspense fallback={null}>
      <DoingBusiness />
    </Suspense>
  );
}
