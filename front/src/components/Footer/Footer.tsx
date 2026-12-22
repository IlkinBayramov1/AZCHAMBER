"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ROUTES, FOOTER_NAV, href } from "../../app/routes";
import { SITE } from "../../app/site";
import { getPublicDocuments } from "../../api/public.api";
import type { PublicDocumentItem } from "../../api/public.api";
import "./Footer.css";

// Default fallback until dynamic Footer documents load from /api/v1/public/documents?footer=true.
const FALLBACK_LEGAL: { id: string; title: string; url: string }[] = [
  { id: "privacy", title: "Privacy Policy", url: "/documents/privacy-policy.pdf" },
  { id: "terms", title: "Terms of Use", url: "/documents/terms-of-use.pdf" },
  { id: "membership-terms", title: "Membership Terms", url: "/documents/membership-terms.pdf" },
  { id: "accessibility", title: "Accessibility Statement", url: "/documents/accessibility-statement.pdf" },
];

export default function Footer() {
  const social = SITE.social.filter((s) => s.url);
  const [remoteLegal, setRemoteLegal] = useState<PublicDocumentItem[] | null>(null);

  useEffect(() => {
    let active = true;
    getPublicDocuments(true)
      .then((res) => {
        if (active) setRemoteLegal(res.documents);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  const legalLinks =
    remoteLegal !== null
      ? remoteLegal.map((d) => ({ id: d.id, title: d.title, url: d.downloadUrl || "#" }))
      : FALLBACK_LEGAL;

  return (
    <footer className="site-footer">
      <div className="wrap site-footer__top">
        <div className="site-footer__about">
          <Link href="/" className="site-footer__brand">
            <img className="site-footer__logo" src="/brand/azcham-logo-light.png" alt="AZCHAM, The Azerbaijan Chamber of Commerce in Hungary, home" width="960" height="329" loading="lazy" />
          </Link>
          <p className="site-footer__desc">
            An independent business association based in Budapest. We help Hungarian and Azerbaijani companies find
            partners, customers and investors in each other's markets.
          </p>
          <Link href={href("contact")} className="site-footer__contact">
            Contact us
          </Link>
        </div>

        {FOOTER_NAV.map(([title, keys]) => (
          <nav key={title} aria-label={title} className="site-footer__col">
            <h2>{title}</h2>
            <ul>
              {keys.map((k) => (
                <li key={k}>
                  <Link href={ROUTES[k].path}>{ROUTES[k].label}</Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      <div className="wrap">
        <p className="site-footer__notice">
          AZCHAM is an independent, non-profit business association registered in Hungary. It is not a government
          body and is not affiliated with the Hungarian Chamber of Commerce and Industry (MKIK), the Azerbaijan Chamber
          of Commerce and Industry, the embassies of either country, or any state institution of Hungary or Azerbaijan.
        </p>
      </div>

      <div className="site-footer__bottom">
        <div className="wrap site-footer__bottom-inner">
          {legalLinks.length > 0 && (
            <ul className="site-footer__links" aria-label="Legal">
              {legalLinks.map((doc) => (
                <li key={doc.id}>
                  <a href={doc.url} target="_blank" rel="noopener noreferrer">
                    {doc.title}
                    <span className="site-footer__pdf" aria-hidden="true">PDF</span>
                    <span className="visually-hidden"> (PDF, opens in a new tab)</span>
                  </a>
                </li>
              ))}
            </ul>
          )}
          {social.length > 0 && (
            <ul className="site-footer__links" aria-label="Social media">
              {social.map((s) => (
                <li key={s.label}>
                  <a href={s.url} target="_blank" rel="noopener noreferrer">
                    {s.label}
                    <span className="visually-hidden"> (opens in a new tab)</span>
                  </a>
                </li>
              ))}
            </ul>
          )}
          <p className="site-footer__copy">© {new Date().getFullYear()} AZCHAM</p>
        </div>
      </div>
    </footer>
  );
}
