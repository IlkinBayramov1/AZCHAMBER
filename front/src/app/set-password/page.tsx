import { Suspense } from "react";
import type { Metadata } from "next";
import SetPasswordPage from "../../features/auth/SetPasswordPage";

export const metadata: Metadata = {
  title: "Create Password",
  description: "Set a new password for your approved AZCHAM Member Portal account.",
};

export default function SetPasswordRoutePage() {
  return (
    <Suspense fallback={null}>
      <SetPasswordPage />
    </Suspense>
  );
}
