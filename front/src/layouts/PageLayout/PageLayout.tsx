import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { IMG } from "../../data/images";
import type { ImgKey } from "../../data/images";
import { href } from "../../app/routes";
import type { Block } from "../../types";
import { slug } from "../../utils";
import BlockView from "../../components/Blocks/Blocks";
import Icon from "../../components/ui/Icon";
import "./PageLayout.css";

type Props = { className?: string; nav: string; title: string; intro: string; blocks: Block[]; img?: ImgKey; eyebrow?: string; hero?: ReactNode };

export default function PageLayout({ className = "", nav, title, intro, blocks, img, eyebrow, hero }: Props) {
  const sections = blocks.filter(b => b.h).map(b => ({ id: slug(b.h!), label: b.h! }));
  const [active, setActive] = useState(sections[0]?.id ?? "");

  useEffect(() => {
    document.title = hero ? "AZ Chamber — Azerbaijan Chamber of Commerce" : `${title} — AZ Chamber`;
    setActive(sections[0]?.id ?? "");
  }, [title, hero]); // eslint-disable-line react-hooks/exhaustive-deps

  // Highlight the section currently in view in the side navigation
  useEffect(() => {
    const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && setActive(e.target.id)), { rootMargin: "-40% 0px -55% 0px" });
    const ids = blocks.filter(b => b.h).map(b => slug(b.h!));
    ids.forEach(id => { const el = document.getElementById(id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, [blocks]);

  const jump = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });

  // Home page: full-width hero and sections, no side navigation
  if (hero) return <div className={`page ${className}`}>{hero}{blocks.map((b, i) => <BlockView key={i} b={b} />)}</div>;

  return (
    <div className={`page ${className}`}>
      <section className="page-header">
        <div className="wrap page-header__inner">
          <div className="page-header__text">
            <nav aria-label="Breadcrumb" className="breadcrumb">
              <ol><li><Link to="/">Home</Link></li><li aria-current="page">{nav}</li></ol>
            </nav>
            {eyebrow && <p className="eyebrow">{eyebrow}</p>}
            <h1>{title}</h1>
            <p className="page-header__intro">{intro}</p>
            <p className="page-header__meta"><span className="status-dot" aria-hidden /> Pilot phase — content under review</p>
          </div>
          {img && <img className="page-header__img" src={IMG[img].src} alt={IMG[img].alt} />}
        </div>
      </section>

      <div className="wrap page-body">
        <aside className="page-aside">
          {sections.length > 1 && (
            <nav aria-label="On this page" className="toc">
              <h2>On this page</h2>
              <label className="toc__select">
                <span className="visually-hidden">Jump to section</span>
                <select value={active} onChange={e => jump(e.target.value)}>
                  {sections.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
                </select>
              </label>
              <ol>
                {sections.map(s => (
                  <li key={s.id}><a href={`#${s.id}`} className={active === s.id ? "is-active" : ""} onClick={e => { e.preventDefault(); jump(s.id); }}>{s.label}</a></li>
                ))}
              </ol>
            </nav>
          )}
          <div className="help-box">
            <h2>Need help?</h2>
            <p>Our team can answer questions about membership, services and doing business in Azerbaijan.</p>
            <Link to={href("contact")} className="link-arrow">Contact us <Icon name="arrow" size={16} /></Link>
          </div>
        </aside>

        <div className="page-main">
          {blocks.map((b, i) => <BlockView key={i} b={b} contained />)}
        </div>
      </div>
    </div>
  );
}
