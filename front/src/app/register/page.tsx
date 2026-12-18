import type { Metadata } from "next";
import RegisterPage from "../../features/auth/RegisterPage";

export const metadata: Metadata = {
  title: "Create Member Account",
};

export default function RegisterRoutePage() {
  return <RegisterPage />;
}
