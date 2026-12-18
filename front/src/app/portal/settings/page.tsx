import type { Metadata } from "next";
import AccountSettings from "../../../features/member-portal/AccountSettings";

export const metadata: Metadata = { title: "Account Settings" };

export default function PortalSettingsPage() {
  return <AccountSettings />;
}
