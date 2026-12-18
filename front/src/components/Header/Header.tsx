"use client";

import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ROUTES, MAIN_NAV, MEGA, href } from "../../app/routes";
import type { RouteKey } from "../../app/routes";
import { useAuth } from "../../app/providers";
import { ChevronDown } from "lucide-react";
import Icon from "../ui/Icon";
import "./Header.css";

const LANGS = [
  { code: "EN", html: "en", name: "English" },
  { code: "HU", html: "hu", name: "Magyar" },
  { code: "AZ", html: "az", name: "Azərbaycanca" },
] as const;

function SearchForm({ id, onDone }: { id: string; onDone?: () => void }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const term = q.trim();
    router.push(term ? `${href("resources")}?q=${encodeURIComponent(term)}` : href("resources"));
    onDone?.();
  };
  return (
    <form className="site-search" role="search" onSubmit={submit}>
      <label htmlFor={id} className="visually-hidden">
        Search the site
      </label>
      <input
        id={id}
        type="search"
        className="site-search__input"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search the site"
      />
      <button type="submit" className="site-search__btn" aria-label="Search">
        <Icon name="search" size={18} />
      </button>
    </form>
  );
}

/** Language menu at the right end of the navigation row (desktop). */
function LangMenu({ lang, onChange }: { lang: string; onChange: (code: string) => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const current = LANGS.find((l) => l.code === lang) ?? LANGS[0];

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        ref.current?.querySelector<HTMLButtonElement>(".lang-menu__btn")?.focus();
      }
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="lang-menu" ref={ref}>
      <button
        type="button"
        className="lang-menu__btn"
        aria-expanded={open}
        aria-controls="lang-menu-list"
        aria-label={`Language: ${current.name}`}
        onClick={() => setOpen((o) => !o)}
      >
        <Icon name="globe" size={18} />
        <span>{current.code}</span>
        <ChevronDown size={16} strokeWidth={2} aria-hidden="true" className="lang-menu__chev" />
      </button>
      <ul id="lang-menu-list" className="lang-menu__list" hidden={!open} aria-label="Choose language">
        {LANGS.map((l) => (
          <li key={l.code}>
            <button
              type="button"
              lang={l.html}
              aria-current={l.code === lang ? "true" : undefined}
              className={l.code === lang ? "is-active" : ""}
              onClick={() => {
                onChange(l.code);
                setOpen(false);
              }}
            >
              <span className="lang-menu__code">{l.code}</span>
              <span className="lang-menu__name">{l.name}</span>
              {l.code === lang && <Icon name="check" size={16} />}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Header() {
  const { user } = useAuth();
  const pathname = usePathname() ?? "/";
  const [menu, setMenu] = useState(false);
  const [mega, setMega] = useState<RouteKey | null>(null);
  const [lang, setLang] = useState("EN");
  const navRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("azc_lang");
      if (saved) setLang(saved);
    } catch {
      /* ignore */
    }
  }, []);

  // Close menus on navigation
  useEffect(() => {
    setMenu(false);
    setMega(null);
  }, [pathname]);

  // Escape closes, click outside closes the mega menu
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMega(null);
        setMenu(false);
      }
    };
    const onClick = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) setMega(null);
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, []);

  useEffect(() => {
    const l = LANGS.find((x) => x.code === lang);
    if (l) document.documentElement.lang = l.html;
  }, [lang]);

  const changeLang = (code: string) => {
    setLang(code);
    try {
      localStorage.setItem("azc_lang", code);
    } catch {
      /* storage unavailable: keep the choice for this visit only */
    }
  };

  const account = user
    ? { to: user.role === "MEMBER" ? "/portal" : "/admin", label: user.role === "MEMBER" ? "Member portal" : "Admin console" }
    : { to: href("portal"), label: "Member login" };

  return (
    <>
      <header className="masthead">
        <div className="wrap masthead__top">
          <Link href="/" className="brand">
            <img className="brand__logo" src="/brand/azcham-logo.png" alt="AZCHAM, The Azerbaijan Chamber of Commerce in Hungary, home" width="960" height="329" />
          </Link>

          <div className="masthead__actions">
            <div className="masthead__search">
              <SearchForm id="search-desktop" />
            </div>
            <Link href={account.to} className="masthead__login">
              {account.label}
            </Link>
            <Link href={href("apply")} className="btn btn--primary btn--sm masthead__join">
              Apply for membership
            </Link>
            <button
              type="button"
              className="menu-toggle"
              aria-expanded={menu}
              aria-controls="mobile-menu"
              onClick={() => setMenu((m) => !m)}
            >
              <span className="menu-toggle__icon" aria-hidden="true" data-open={menu} />
              {menu ? "Close" : "Menu"}
            </button>
          </div>
        </div>

        {/* Primary navigation (desktop) */}
        <div className="primary-nav" ref={navRef} onMouseLeave={() => setMega(null)}>
          <div className="wrap primary-nav__inner">
          <nav aria-label="Main">
            <ul className="primary-nav__list">
              {MAIN_NAV.map((k) => {
                const panel = MEGA[k];
                const open = mega === k;
                return (
                  <li key={k} className="primary-nav__item" onMouseEnter={() => setMega(panel ? k : null)}>
                    <Link
                      href={ROUTES[k].path}
                      className={`primary-nav__link${pathname === ROUTES[k].path || pathname.startsWith(`${ROUTES[k].path}/`) ? " active" : ""}`}
                      aria-current={pathname === ROUTES[k].path ? "page" : undefined}
                    >
                      {ROUTES[k].label}
                    </Link>
                    {panel && (
                      <>
                        <button
                          type="button"
                          className="primary-nav__toggle"
                          aria-expanded={open}
                          aria-controls={`mega-${k}`}
                          aria-label={`${ROUTES[k].label} menu`}
                          onClick={() => setMega(open ? null : k)}
                        >
                          <ChevronDown size={16} strokeWidth={2} aria-hidden="true" />
                        </button>
                        <div id={`mega-${k}`} className="mega" hidden={!open}>
                          <div className="wrap mega__inner">
                            <div className="mega__intro">
                              <h2 className="mega__title">{ROUTES[k].label}</h2>
                              <p>{panel.intro}</p>
                              <Link href={ROUTES[k].path} className="mega__overview">
                                {ROUTES[k].label} overview
                              </Link>
                            </div>
                            <ul className="mega__links">
                              {panel.links.map(([label, page, anchor, desc]) => (
                                <li key={label}>
                                  <Link href={href(page, anchor || undefined)}>
                                    <span className="mega__link-title">{label}</span>
                                    <span className="mega__link-desc">{desc}</span>
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </>
                    )}
                  </li>
                );
              })}
            </ul>
          </nav>
          <LangMenu lang={lang} onChange={changeLang} />
          </div>
        </div>

        {/* Mobile menu: pushes content down, no overlay */}
        <div id="mobile-menu" className="mobile-menu" hidden={!menu}>
          <div className="wrap">
            <SearchForm id="search-mobile" onDone={() => setMenu(false)} />
            <div className="mobile-lang" role="group" aria-labelledby="mobile-lang-label">
              <span id="mobile-lang-label" className="mobile-lang__label">
                <Icon name="globe" size={16} />
                Language
              </span>
              <div className="mobile-lang__options">
                {LANGS.map((l) => (
                  <button
                    key={l.code}
                    type="button"
                    lang={l.html}
                    aria-pressed={l.code === lang}
                    className={l.code === lang ? "is-active" : ""}
                    onClick={() => changeLang(l.code)}
                  >
                    <b>{l.code}</b>
                    <span>{l.name}</span>
                  </button>
                ))}
              </div>
            </div>
            <nav aria-label="Main">
              <ul className="mobile-menu__list">
                {(Object.keys(ROUTES) as RouteKey[]).map((k) => {
                  const isActive = k === "home" ? pathname === "/" : pathname === ROUTES[k].path || pathname.startsWith(`${ROUTES[k].path}/`);
                  return (
                    <li key={k}>
                      <Link href={ROUTES[k].path} className={isActive ? "active" : undefined} aria-current={isActive ? "page" : undefined}>
                        {ROUTES[k].label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>
            <div className="mobile-menu__actions">
              <Link href={href("apply")} className="btn btn--primary btn--block">
                Apply for membership
              </Link>
              <Link href={account.to} className="btn btn--secondary btn--block">
                {account.label}
              </Link>
            </div>
          </div>
        </div>
      </header>
    </>
  );
}
