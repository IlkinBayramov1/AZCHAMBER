import { Suspense } from "react";
import type { Metadata } from "next";
import CountryNetwork from "../../../views/CountryNetwork/CountryNetwork";

export const metadata: Metadata = {
  title: "Our network",
  description: "The Hungary–Azerbaijan network and partner chambers.",
};

export default function CountryNetworkPage() {
  return (
    <Suspense fallback={null}>
      <CountryNetwork />
    </Suspense>
  );
}
