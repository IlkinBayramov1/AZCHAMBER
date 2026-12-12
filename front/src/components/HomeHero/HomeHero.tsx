import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { IMG } from "../../data/images";
import { href } from "../../app/routes";
import Icon from "../ui/Icon";
import type { IconName } from "../ui/Icon";
import "./HomeHero.css";

const POPULAR: [string, string, string?][] = [
  ["Membership application", "membership", "membership-application"],
  ["Doing business guide", "doing"],
  ["Investment sectors", "invest", "investment-sectors"],
  ["Trade corridors", "trade", "azerbaijan-s-trade-corridors"],
];

const QUICK: [IconName, string, string, string, string?][] = [
  ["briefcase", "I am a business", "Grow, find partners and reach new customers", "membership"],
  ["chart", "I am an investor", "Opportunities, sectors and local partners", "invest"],
  ["ship", "I want to trade", "Import, export and distribution partners", "trade"],
  ["handshake", "I want to partner", "Cooperate as an institution or chamber", "partners", "become-a-partner"],
  ["doc", "Request a service", "Consulting, research, matching and more", "services", "request-a-service"],
  ["map", "Doing business guide", "Registration, tax, customs and regions", "doing"],
  ["calendar", "Events", "Forums, networking and delegations", "events"],
  ["book", "Resources", "Guides, reports and templates", "resources"],
];

export default function HomeHero() {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  return (
    <>
      <section className="home-hero">
        <img className="home-hero__img" src={IMG.hero1.src} alt={IMG.hero1.alt} fetchPriority="high" />
        <div className="wrap home-hero__inner">
          <div className="home-hero__panel">
            <p className="eyebrow eyebrow--light">Business network · Azerbaijan</p>
            <h1>Connecting businesses. Facilitating trade. Creating opportunities.</h1>
            <p className="home-hero__intro">
              AZ Chamber connects local and international businesses, supports trade and investment, and builds
              opportunities for long-term economic cooperation.
            </p>
            <form className="home-search" role="search" onSubmit={e => {
              e.preventDefault();
              const q = query.trim();
              navigate(q ? `${href("resources")}?q=${encodeURIComponent(q)}` : href("resources"));
            }}>
              <label htmlFor="home-search">What are you looking for?</label>
              <div>
                <input id="home-search" type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="e.g. company registration, export guide" />
                <button type="submit" className="btn btn--accent"><Icon name="search" size={18} /> Search</button>
              </div>
            </form>
            <div className="home-hero__popular">
              <span>Popular:</span>
              {POPULAR.map(([label, p, a]) => <Link key={label} to={href(p, a)}>{label}</Link>)}
            </div>
          </div>
        </div>
        <span className="home-hero__credit">Photo: Unsplash</span>
      </section>

      <div className="pilot-notice" role="note">
        <div className="wrap pilot-notice__inner">
          <Icon name="shield" size={20} />
          <p><strong>Pilot phase.</strong> AZ Chamber is launching in Azerbaijan. Online applications, the Member Portal and service requests will open in stages.</p>
        </div>
      </div>

      <section className="quick" aria-labelledby="quick-title">
        <div className="wrap">
          <h2 id="quick-title" className="quick__title">How can we help you?</h2>
          <ul className="quick__grid">
            {QUICK.map(([icon, t, d, p, a]) => (
              <li key={t}>
                <Link to={href(p, a)} className="quick__tile">
                  <span className="quick__icon"><Icon name={icon} /></span>
                  <span className="quick__text"><strong>{t}</strong><span>{d}</span></span>
                  <Icon name="arrow" size={18} className="quick__arrow" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
