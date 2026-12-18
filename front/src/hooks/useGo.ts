"use client";

import { useRouter } from "next/navigation";
import { href } from "../app/routes";

/** go("services") or go("services", "request-a-service") — navigates to the page URL (and section). */
export function useGo() {
  const router = useRouter();
  return (page: string, anchor?: string) => router.push(href(page, anchor));
}
