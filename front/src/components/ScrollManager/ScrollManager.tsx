import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import "./ScrollManager.css";

/** Scrolls to the top on page change, or to #section when the URL has a hash. Also shows a back-to-top button. */
export default function ScrollManager() {
  const { pathname, hash, key } = useLocation();
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    if (!hash) { window.scrollTo({ top: 0 }); return; }
    const t = setTimeout(() => {
      try {
        const id = decodeURIComponent(hash.slice(1));
        const el = document.getElementById(id);
        if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      } catch {
        // Ignore malformed URI hash
      }
    }, 60);
    return () => clearTimeout(t);
  }, [pathname, hash, key]);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 700);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <button type="button" className={`to-top ${showTop ? "is-visible" : ""}`} onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} aria-label="Back to top">
      ↑ <span>Top</span>
    </button>
  );
}
