import { useEffect } from "react";
import { SITE } from "../../app/site";

/** Sets the document title and meta description for the current page. */
export default function PageMeta({ title, description }: { title?: string; description?: string }) {
  useEffect(() => {
    document.title = title ? `${title} | ${SITE.name}` : `${SITE.name} | ${SITE.fullName}`;
    const desc = description ?? SITE.defaultDescription;
    for (const sel of ['meta[name="description"]', 'meta[property="og:description"]']) {
      document.querySelector(sel)?.setAttribute("content", desc);
    }
    document.querySelector('meta[property="og:title"]')?.setAttribute("content", document.title);
  }, [title, description]);
  return null;
}
