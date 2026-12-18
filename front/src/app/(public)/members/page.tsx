import { Suspense } from "react";
import type { Metadata } from "next";
import Members from "../../../views/Members/Members";

export const metadata: Metadata = {
  title: "All members",
  description: "Hungarian, Azerbaijani and other companies and organisations that are members of AZCHAM.",
};

export default function MembersPage() {
  return (
    <Suspense fallback={null}>
      <Members />
    </Suspense>
  );
}
