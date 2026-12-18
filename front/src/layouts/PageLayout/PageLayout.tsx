import Select from "../../components/ui/Select";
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

type Props = {
  className?: string;
  nav: string;
  title: string;
  intro: string;
  blocks: Block[];
  img?: ImgKey;
  eyebrow?: string;
  hero?: ReactNode;
};

export default function PageLayout({
  className = "",
  nav,
  title,
  intro,
  blocks,
  img,
  eyebrow,
  hero,
}: Props) {
  const sections = blocks.filter((b) => b.h).map((b) => ({ id: slug(b.h!), label: b.h! }));
  const [active, setActive] = useState(sections[0]?.id ?? "");

  useEffect(() => {
    document.title = hero
      ? "AZCHAM | Azerbaijan Chamber of Commerce in Hungary"
      : `${title} | AZCHAM`;
    setActive(sections[0]?.id ?? "");
  }, [title, hero]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-35% 0px -55% 0px" }
    );
    const ids = blocks.filter((b) => b.h).map((b) => slug(b.h!));
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, [blocks]);

  const jump = (id: string) =>
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });

  // Home page: full-width hero and sections
  if (hero) {
    return (
      <div className={`page ${className}`}>
        {hero}
        {blocks.map((b, i) => (
          <BlockView key={i} b={b} />
        ))}
      </div>
    );
  }

  return (
    <div className={`page ${className}`}>
      <section className="page-header" aria-labelledby="page-title">
        {img && <img className="page-header__bg" src={IMG[img].src} alt="" fetchPriority="high" decoding="async" />}
        <div className="page-header__overlay" aria-hidden="true" />
        <div className="wrap page-header__inner">
          <nav aria-label="Breadcrumb" className="breadcrumb">
            <ol>
              <li>
                <Link to="/">Home</Link>
              </li>
              <li aria-current="page">{nav}</li>
            </ol>
          </nav>
          {eyebrow && <p className="page-header__kicker">{eyebrow}</p>}
          <h1 id="page-title">{title}</h1>
          <p className="page-header__intro">{intro}</p>
        </div>
      </section>

      <div className="wrap page-body">
        <aside className="page-aside">
          {sections.length > 1 && (
            <nav aria-label="On this page" className="toc">
              <h2>On this page</h2>
              <Select
                className="toc__select"
                label="Jump to section"
                value={active}
                onChange={jump}
                options={sections.map((sec) => ({ value: sec.id, label: sec.label }))}
              />
              <ol>
                {sections.map((s) => (
                  <li key={s.id}>
                    <a
                      href={`#${s.id}`}
                      className={active === s.id ? "is-active" : ""}
                      onClick={(e) => {
                        e.preventDefault();
                        jump(s.id);
                      }}
                    >
                      {s.label}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          )}

          <div className="help-box">
            <h2>Need help?</h2>
            <p>
              The secretariat can advise on membership, services, trade missions and market entry.
            </p>
            <Link to={href("contact")} className="help-box__link">
              <span>Contact us</span>
              <Icon name="arrow" size={16} />
            </Link>
          </div>
        </aside>

        <div className="page-main">
          {blocks.map((b, i) => (
            <BlockView key={i} b={b} contained />
          ))}
        </div>
      </div>
    </div>
  );
}