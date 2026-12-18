import type { Metadata } from "next";
import MemberDirectory from "../../../features/member-portal/MemberDirectory";

export const metadata: Metadata = { title: "Member Directory" };

export default function PortalDirectoryPage() {
  return <MemberDirectory />;
}
