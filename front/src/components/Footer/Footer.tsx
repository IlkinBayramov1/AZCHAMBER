import { useState } from "react";
import { Link } from "react-router-dom";
import { ROUTES, FOOTER_NAV } from "../../app/routes";
import { submitNewsletter } from "../../api/forms.api";
import Icon from "../ui/Icon";
import "./Footer.css";

const LEGAL: [string, string][] = [
  ["Privacy Policy", "/contact"],
  ["Terms of Use", "/about"],
  ["Membership Terms", "/membership"],
  ["Cookie Settings", "/contact"],
  ["Accessibility", "/contact"],
];
const SOCIAL: [string, string][] = [
  ["LinkedIn", "https://www.linkedin.com"],
  ["Facebook", "https://www.facebook.com"],
  ["Instagram", "https://www.instagram.com"],
  ["YouTube", "https://www.youtube.com"],
];

export default function Footer() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const onSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed) {
      setStatus({ ok: false, text: "Please enter an email address." });
      return;
    }
    setBusy(true);
    setStatus(null);
    try {
      const res = await submitNewsletter(trimmed);
      setStatus({ ok: true, text: res.message || "Subscribed." });
      setEmail("");
    } catch (err) {
      setStatus({ ok: false, text: err instanceof Error ? err.message : "Could not subscribe right now." });
    } finally {
      setBusy(false);
    }
  };

  return (
    <footer className="site-footer">
      <div className="wrap site-footer__top">
        <div className="site-footer__brand">
          <p className="site-footer__name"><span className="brand__mark" aria-hidden><span>AZ</span></span> AZ Chamber</p>
          <p>An independent business association, business services provider and international B2B network. Pilot market: Azerbaijan.</p>
          <form className="site-footer__news" onSubmit={onSubscribe}>
            <label htmlFor="footer-news">Subscribe to business updates</label>
            <div>
              <input id="footer-news" type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="Email address" />
              <button type="submit" disabled={busy} aria-label="Subscribe"><Icon name="arrow" size={18} /></button>
            </div>
            {status && <p role="status" style={{ fontSize: "0.85rem", marginTop: "0.4rem", color: status.ok ? "#a8e6cf" : "#ffb3b3" }}>{status.text}</p>}
          </form>
        </div>
        {FOOTER_NAV.map(([title, keys]) => (
          <nav key={title} aria-label={title}>
            <h2>{title}</h2>
            <ul>{keys.map(k => <li key={k}><Link to={ROUTES[k].path}>{ROUTES[k].label}</Link></li>)}</ul>
          </nav>
        ))}
      </div>
      <div className="site-footer__notice">
        <div className="wrap">
          AZ Chamber is an independent business association. It is not a government body and is not affiliated with the
          Chamber of Commerce and Industry of the Republic of Azerbaijan or any state institution.
        </div>
      </div>
      <div className="site-footer__bottom">
        <div className="wrap">
          <span>© {new Date().getFullYear()} AZ Chamber. All rights reserved.</span>
          <span className="site-footer__links">{LEGAL.map(([label, to]) => <Link key={label} to={to}>{label}</Link>)}</span>
          <span className="site-footer__links">{SOCIAL.map(([label, url]) => <a key={label} href={url} target="_blank" rel="noreferrer">{label}</a>)}</span>
        </div>
      </div>
    </footer>
  );
}
