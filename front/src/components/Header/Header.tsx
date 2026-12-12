import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { ROUTES, MAIN_NAV, MEGA, href } from "../../app/routes";
import type { RouteKey } from "../../app/routes";
import { useAuth } from "../../app/providers";
import Icon from "../ui/Icon";
import "./Header.css";

const LANGS = ["EN", "AZ", "RU"];

export default function Header() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [menu, setMenu] = useState(false);
  const [mega, setMega] = useState<RouteKey | null>(null);
  const [searchQ, setSearchQ] = useState("");
  const [lang, setLang] = useState(() => localStorage.getItem("azc_lang") || "EN");

  const changeLang = (next: string) => {
    setLang(next);
    localStorage.setItem("azc_lang", next);
  };

  // Close menus on page change
  useEffect(() => { setMenu(false); setMega(null); }, [pathname]);
  useEffect(() => { document.body.style.overflow = menu ? "hidden" : ""; }, [menu]);

  const m = mega ? MEGA[mega] : undefined;
  const langs = (
    <div className="lang" role="group" aria-label="Language">
      {LANGS.map(l => <button key={l} type="button" className={l === lang ? "is-active" : ""} aria-pressed={l === lang} onClick={() => changeLang(l)}>{l}</button>)}
    </div>
  );

  return (
    <header className="site-header" onMouseLeave={() => setMega(null)}>
      {/* Identity strip */}
      <div className="identity">
        <div className="wrap identity__inner">
          <p className="identity__text">
            <span className="identity__flag" aria-hidden />
            AZ Chamber — independent business association<span className="identity__extra"> · Pilot market: Azerbaijan</span>
          </p>
          <div className="identity__tools">
            <Link to={href("network")}>Country Network</Link>
            {langs}
          </div>
        </div>
      </div>

      {/* Masthead */}
      <div className="masthead">
        <div className="wrap masthead__inner">
          <Link to="/" className="brand" aria-label="AZ Chamber — home">
            <span className="brand__mark" aria-hidden><span>AZ</span></span>
            <span className="brand__text">
              <span className="brand__name">AZ Chamber</span>
              <span className="brand__sub">Azerbaijan Chamber of Commerce</span>
            </span>
          </Link>

          <form className="site-search" role="search" onSubmit={e => {
            e.preventDefault();
            const q = searchQ.trim();
            navigate(q ? `${href("resources")}?q=${encodeURIComponent(q)}` : href("resources"));
          }}>
            <label htmlFor="site-search" className="visually-hidden">Search the website</label>
            <input id="site-search" type="search" value={searchQ} onChange={e => setSearchQ(e.target.value)} placeholder="Search services, guides, sectors…" />
            <button type="submit" aria-label="Search"><Icon name="search" size={20} /></button>
          </form>

          <div className="masthead__actions">
            {user ? (
              <Link to={user.role === "MEMBER" ? "/portal" : "/admin"} className="masthead__login">
                <Icon name="users" size={18} /> {user.role === "MEMBER" ? "My Portal" : "Admin Console"}
              </Link>
            ) : (
              <Link to={href("portal")} className="masthead__login"><Icon name="users" size={18} /> Member Login</Link>
            )}
            <Link to={href("membership", "membership-application")} className="btn btn--accent">Become a Member</Link>
          </div>

          <button type="button" className={`burger ${menu ? "is-open" : ""}`} onClick={() => setMenu(!menu)} aria-expanded={menu} aria-controls="mobile-nav">
            <span className="burger__lines" aria-hidden><span /><span /><span /></span>
            <span className="burger__label">{menu ? "Close" : "Menu"}</span>
          </button>
        </div>
      </div>

      {/* Primary navigation */}
      <nav className="primary-nav" aria-label="Main">
        <div className="wrap primary-nav__inner">
          <NavLink to="/" end className="primary-nav__home" aria-label="Home"><Icon name="building" size={18} /></NavLink>
          {MAIN_NAV.map(k => (
            <NavLink key={k} to={ROUTES[k].path} onMouseEnter={() => setMega(MEGA[k] ? k : null)} onFocus={() => setMega(MEGA[k] ? k : null)}
              className={({ isActive }) => `${isActive ? "is-active" : ""} ${MEGA[k] ? "has-menu" : ""}`}>
              {ROUTES[k].label}
            </NavLink>
          ))}
        </div>

        {m && mega && (
          <div className="dropdown">
            <div className="wrap dropdown__inner">
              <div className="dropdown__intro">
                <h2>{ROUTES[mega].label}</h2>
                <p>{m.intro}</p>
                <Link to={ROUTES[mega].path} className="link-arrow">Go to {ROUTES[mega].label} <Icon name="arrow" size={16} /></Link>
              </div>
              <ul className="dropdown__links">
                {m.links.map(([label, p, a, d]) => (
                  <li key={label}><Link to={href(p, a || undefined)}><strong>{label}</strong><span>{d}</span></Link></li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </nav>

      {/* Mobile navigation */}
      <nav id="mobile-nav" className={`mobile-nav ${menu ? "is-open" : ""}`} aria-label="Mobile" hidden={!menu}>
        <ul>
          {(Object.keys(ROUTES) as RouteKey[]).map(k => (
            <li key={k}><NavLink to={ROUTES[k].path} end={k === "home"}>{ROUTES[k].label} <Icon name="arrow" size={16} /></NavLink></li>
          ))}
        </ul>
        <div className="mobile-nav__foot">
          {langs}
          <Link to={href("membership", "membership-application")} className="btn btn--accent">Become a Member</Link>
        </div>
      </nav>
    </header>
  );
}
