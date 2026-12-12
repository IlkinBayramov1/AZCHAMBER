import { Outlet } from "react-router-dom";
import Header from "../../components/Header/Header";
import Footer from "../../components/Footer/Footer";
import CtaBand from "../../components/CtaBand/CtaBand";

export default function PublicLayout() {
  return (
    <>
      <a className="skip" href="#main">Skip to main content</a>
      <Header />
      <main id="main">
        <Outlet />
        <CtaBand />
      </main>
      <Footer />
    </>
  );
}
