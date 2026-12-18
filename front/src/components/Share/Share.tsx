"use client";

import { useEffect, useState } from "react";
import Icon from "../ui/Icon";
import "./Share.css";

/* Brand marks drawn in the same line style as the site's other icons. */
const Brand = {
  linkedin: (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="3" />
      <path d="M8 10.5V17M8 7.5v.01M11.5 17v-6.5M11.5 13.5a2.75 2.75 0 0 1 5.5 0V17" />
    </svg>
  ),
  facebook: (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M15 3h-2a4 4 0 0 0-4 4v3H7v3h2v8h3v-8h3l1-3h-4V7a1 1 0 0 1 1-1h2z" />
    </svg>
  ),
  x: (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true">
      <path d="M4 4l16 16M20 4L4 20" />
    </svg>
  ),
};

/** "Share this …" row: LinkedIn, Facebook, X, email and copy link for the current page. */
export default function Share({ title, heading = "Share this article" }: { title: string; heading?: string }) {
  const [copied, setCopied] = useState(false);
  const [url, setUrl] = useState("");
  useEffect(() => {
    setUrl(window.location.href.split("#")[0]);
  }, []);
  const u = encodeURIComponent(url);
  const t = encodeURIComponent(title);
  const links = [
    { label: "LinkedIn", icon: Brand.linkedin, href: `https://www.linkedin.com/sharing/share-offsite/?url=${u}` },
    { label: "Facebook", icon: Brand.facebook, href: `https://www.facebook.com/sharer/sharer.php?u=${u}` },
    { label: "X", icon: Brand.x, href: `https://twitter.com/intent/tweet?url=${u}&text=${t}` },
  ];

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // Older browsers: fall back to a temporary text field
      const field = document.createElement("textarea");
      field.value = url;
      document.body.appendChild(field);
      field.select();
      document.execCommand("copy");
      field.remove();
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2500);
  };

  return (
    <section className="share" aria-labelledby="share-title">
      <h2 id="share-title">{heading}</h2>
      <ul>
        {links.map((s) => (
          <li key={s.label}>
            <a href={s.href} target="_blank" rel="noopener noreferrer">
              {s.icon}
              <span>{s.label}</span>
              <span className="visually-hidden"> (opens in a new tab)</span>
            </a>
          </li>
        ))}
        <li>
          <a href={`mailto:?subject=${t}&body=${u}`}>
            <Icon name="mail" size={18} />
            <span>Email</span>
          </a>
        </li>
        <li>
          <button type="button" onClick={copy}>
            <Icon name={copied ? "check" : "link"} size={18} />
            <span>{copied ? "Link copied" : "Copy link"}</span>
          </button>
        </li>
      </ul>
      <p className="visually-hidden" aria-live="polite">{copied ? "Link copied to clipboard" : ""}</p>
    </section>
  );
}
