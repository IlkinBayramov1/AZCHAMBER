import type { ReactNode } from "react";
import Header from "../../components/Header/Header";
import Footer from "../../components/Footer/Footer";

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <a className="skip" href="#main">Skip to main content</a>
      <Header />
      <main id="main">{children}</main>
      <Footer />
    </>
  );
}
