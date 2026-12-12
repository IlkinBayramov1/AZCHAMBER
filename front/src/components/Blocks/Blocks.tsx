import { useEffect, useRef, useState } from "react";
import type React from "react";
import { Link as RouterLink, useNavigate, useSearchParams } from "react-router-dom";
import { href } from "../../app/routes";
import { IMG } from "../../data/images";
import { slug } from "../../utils";
import { submitForm, submitNewsletter } from "../../api/forms.api";
import type { FormCategory } from "../../api/forms.api";
import { useAuth } from "../../app/providers";
import type { Block, Card, Link, Panel } from "../../types";
import Icon from "../ui/Icon";
import "./Blocks.css";

/* ---------- helpers ---------- */
const isLong = (f: string) => /description|message|proposal|information|reason|objective|benefits|experience|network|sought|requirements|details/i.test(f);
const inputType = (f: string) => (/upload/i.test(f) ? "file" : /email/i.test(f) ? "email" : /password/i.test(f) ? "password" : /phone/i.test(f) ? "tel" : /date/i.test(f) ? "date" : /website/i.test(f) ? "url" : "text");
const pad = (n: number) => String(n).padStart(2, "0");

function LinkBtn({ link, cls = "link-arrow" }: { link: Link; cls?: string }) {
  return <RouterLink to={href(link[1], link[2])} className={cls}>{link[0]} <Icon name="arrow" size={16} /></RouterLink>;
}

function Points({ items }: { items?: string[] }) {
  return items?.length ? <ul className="points">{items.map(p => <li key={p}><Icon name="check" size={16} />{p}</li>)}</ul> : null;
}

/* ---------- animated counter ---------- */
function Counter({ to, suffix = "" }: { to: number; suffix?: string }) {
  const [v, setV] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now(), dur = 1400;
      const tick = (t: number) => {
        const k = Math.min(1, (t - t0) / dur);
        setV(Math.round(to * (1 - Math.pow(1 - k, 3))));
        if (k < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }, { threshold: 0.5 });
    io.observe(el);
    return () => io.disconnect();
  }, [to]);
  return <span ref={ref}>{v}{suffix}</span>;
}

/* ---------- block renderers ---------- */
function Cards({ items, cols = 3 }: { items: Card[]; cols?: number }) {
  return (
    <div className={`cards cards--${cols}`}>
      {items.map(c => (
        <article key={c.title} className={`card ${c.img ? "card--img" : ""}`}>
          {c.img && <div className="card__media"><img src={IMG[c.img].src} alt={IMG[c.img].alt} loading="lazy" /></div>}
          <div className="card__body">
            {c.icon && <span className="card__icon"><Icon name={c.icon} /></span>}
            {c.tag && <span className="tag">{c.tag}</span>}
            <h3>{c.title}</h3>
            <p>{c.text}</p>
            <Points items={c.points} />
            {c.link && <LinkBtn link={c.link} />}
          </div>
        </article>
      ))}
    </div>
  );
}

function Tabs({ items }: { items: Panel[] }) {
  const [i, setI] = useState(0);
  if (!items.length) return null;
  const p = items[i] ?? items[0];
  return (
    <div className="tabs">
      <div className="tabs__list" role="tablist">
        {items.map((t, n) => <button key={t.label} type="button" role="tab" aria-selected={n === i} className={n === i ? "is-active" : ""} onClick={() => setI(n)}>{t.label}</button>)}
      </div>
      <div key={i} className={`tabs__panel ${p.img ? "tabs__panel--img" : ""}`} role="tabpanel">
        <div>
          {p.tag && <span className="tag">{p.tag}</span>}
          <h3>{p.title}</h3>
          <p>{p.text}</p>
          <Points items={p.points} />
        </div>
        {p.img && <img src={IMG[p.img].src} alt={IMG[p.img].alt} loading="lazy" />}
      </div>
    </div>
  );
}

function Explorer({ items }: { items: Panel[] }) {
  const [i, setI] = useState(0);
  if (!items.length) return null;
  const p = items[i] ?? items[0];
  return (
    <div className="explorer">
      <div className="explorer__list" role="tablist" aria-orientation="vertical">
        {items.map((t, n) => (
          <button key={t.label} type="button" role="tab" aria-selected={n === i} className={n === i ? "is-active" : ""} onClick={() => setI(n)}>
            <span className="explorer__num">{pad(n + 1)}</span>{t.label}<Icon name="arrow" size={16} />
          </button>
        ))}
      </div>
      <div key={i} className="explorer__panel" role="tabpanel">
        {p.img && <img src={IMG[p.img].src} alt={IMG[p.img].alt} loading="lazy" />}
        {p.tag && <span className="tag">{p.tag}</span>}
        <h3>{p.title}</h3>
        <p>{p.text}</p>
        <Points items={p.points} />
      </div>
    </div>
  );
}

function Accordion({ items }: { items: [string, string][] }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="accordion">
      {items.map(([q, a], n) => (
        <div key={q} className={`acc ${open === n ? "is-open" : ""}`}>
          <button type="button" aria-expanded={open === n} onClick={() => setOpen(open === n ? null : n)}>
            <span>{q}</span><Icon name="plus" size={20} />
          </button>
          <div className="acc__body"><div><p>{a}</p></div></div>
        </div>
      ))}
    </div>
  );
}

function Process({ items }: { items: { title: string; text: string }[] }) {
  const [i, setI] = useState(0);
  if (!items.length) return null;
  const current = items[i] ?? items[0];
  return (
    <div className="process">
      <div className="process__track" style={{ ["--p" as string]: String(i / Math.max(1, items.length - 1)) }}>
        {items.map((s, n) => (
          <button key={s.title} type="button" className={`process__step ${n <= i ? "is-done" : ""} ${n === i ? "is-active" : ""}`} onClick={() => setI(n)} aria-current={n === i}>
            <span className="process__dot">{n + 1}</span><span className="process__title">{s.title}</span>
          </button>
        ))}
      </div>
      <div key={i} className="process__detail">
        <span className="process__count">Step {i + 1} of {items.length}</span>
        <h3>{current.title}</h3>
        <p>{current.text}</p>
        <div className="process__nav">
          <button type="button" className="btn btn--secondary btn--sm" disabled={i === 0} onClick={() => setI(i - 1)}>Previous</button>
          <button type="button" className="btn btn--primary btn--sm" disabled={i === items.length - 1} onClick={() => setI(i + 1)}>Next step</button>
        </div>
      </div>
    </div>
  );
}

function Filter({ cats, items }: { cats: string[]; items: { cat: string; title: string; text: string; meta?: string }[] }) {
  const [searchParams] = useSearchParams();
  const [c, setC] = useState("All");
  const [q, setQ] = useState(() => searchParams.get("q") ?? "");
  useEffect(() => {
    const paramQ = searchParams.get("q");
    if (paramQ !== null) setQ(paramQ);
  }, [searchParams]);
  const shown = items.filter(x => (c === "All" || x.cat === c) && (x.title + x.text).toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="filter">
      <div className="filter__bar">
        <div className="chips">{["All", ...cats].map(x => <button key={x} type="button" className={x === c ? "is-active" : ""} onClick={() => setC(x)}>{x}</button>)}</div>
        <label className="search"><Icon name="search" size={18} /><input type="search" placeholder="Search…" value={q} onChange={e => setQ(e.target.value)} aria-label="Search" /></label>
      </div>
      <div className="filter__grid">
        {shown.map(x => (
          <article key={x.title} className="fitem">
            <span className="tag">{x.cat}</span>
            <h3>{x.title}</h3>
            <p>{x.text}</p>
            {x.meta && <span className="fitem__meta">{x.meta}</span>}
          </article>
        ))}
        {!shown.length && <p className="empty">No items match your selection.</p>}
      </div>
    </div>
  );
}

function Tiers({ items, note }: { items: { name: string; tag: string; for: string; points: string[]; featured?: boolean }[]; note?: string }) {
  const navigate = useNavigate();
  const [sel, setSel] = useState(() => Math.max(0, items.findIndex(x => x.featured)));
  return (
    <>
      <div className="tiers">
        {items.map((t, n) => (
          <article key={t.name} className={`tier ${n === sel ? "is-selected" : ""}`} onMouseEnter={() => setSel(n)}>
            <span className="tier__tag">{t.tag}</span>
            <h3>{t.name}</h3>
            <p className="tier__for">{t.for}</p>
            <Points items={t.points} />
            <button type="button" className={`btn ${n === sel ? "btn--brass" : "btn--secondary"} btn--block`} onClick={() => navigate(`/membership?tier=${encodeURIComponent(t.name)}#membership-application`)}>Apply</button>
          </article>
        ))}
      </div>
      {note && <p className="note">{note}</p>}
    </>
  );
}

const MAX_FILE_BYTES = 5 * 1024 * 1024;

function detectCategory(cta: string, fields: string[]): FormCategory {
  const joined = `${cta} ${fields.join(" ")}`.toLowerCase();
  if (/country partner/.test(joined) || /existing chamber/.test(joined)) return "country-partner";
  if (/service/.test(joined)) return "service";
  if (/membership|application/.test(joined)) return "membership";
  if (/subscribe|newsletter/.test(joined)) return "newsletter";
  if (/message|contact/.test(joined)) return "contact";
  return "general";
}

function Form({ fields, cta, options, aside }: { fields: string[]; cta: string; options?: Record<string, string[]>; aside?: { title: string; points: string[] } }) {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [searchParams] = useSearchParams();
  const isLoginForm = fields.length === 2 && fields[0] === "Email" && fields[1] === "Password";
  const isNewsletter = /subscribe/i.test(cta) && fields.includes("Email");
  const [values, setValues] = useState<Record<string, string>>({});
  const [files, setFiles] = useState<File[]>([]);
  const [agreed, setAgreed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    const tier = searchParams.get("tier");
    if (tier && options) {
      const catField = fields.find(f => /category|tier/i.test(f));
      if (catField && options[catField]?.includes(tier)) {
        setValues(prev => ({ ...prev, [catField]: tier }));
      }
    }
  }, [searchParams, fields, options]);

  const setVal = (field: string, val: string) => setValues(prev => ({ ...prev, [field]: val }));

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files ?? []);
    const oversized = selected.find(f => f.size > MAX_FILE_BYTES);
    if (oversized) {
      setFeedback({ ok: false, text: `File "${oversized.name}" exceeds the 5 MB limit.` });
      e.target.value = "";
      return;
    }
    setFeedback(null);
    setFiles(selected);
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    if (!isLoginForm && !agreed) {
      setFeedback({ ok: false, text: "Please agree to the Privacy Policy before submitting." });
      return;
    }

    setBusy(true);
    try {
      if (isLoginForm) {
        const user = await login(values["Email"] ?? "", values["Password"] ?? "");
        navigate(user.role === "ADMIN" || user.role === "COUNTRY_ADMIN" ? "/admin" : "/portal");
        return;
      } else if (isNewsletter) {
        const res = await submitNewsletter(values["Email"] ?? "", values["Interests"]);
        setFeedback({ ok: true, text: res.message });
        setValues({});
      } else {
        const category = detectCategory(cta, fields);
        const res = await submitForm(category, values, files);
        setFeedback({ ok: true, text: res.message });
        setValues({});
        setFiles([]);
      }
    } catch (err) {
      setFeedback({ ok: false, text: err instanceof Error ? err.message : "Submission failed. Please try again." });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={`form-wrap ${aside ? "form-wrap--aside" : ""}`}>
      <form className="form" onSubmit={onSubmit}>
        {fields.map(f => {
          const type = inputType(f);
          const isRequired = type === "email" || type === "password" || /name|subject|message/i.test(f);
          return (
            <label key={f} className={`field ${isLong(f) ? "field--wide" : ""}`}>
              <span>{f}</span>
              {options?.[f] ? (
                <select value={values[f] ?? ""} required={isRequired} onChange={e => setVal(f, e.target.value)}>
                  <option value="" disabled>Select…</option>
                  {options[f].map(o => <option key={o} value={o}>{o}</option>)}
                </select>
              ) : isLong(f) ? (
                <textarea rows={4} required={isRequired} value={values[f] ?? ""} onChange={e => setVal(f, e.target.value)} />
              ) : type === "file" ? (
                <input type="file" accept=".pdf,.doc,.docx,.png,.jpg,.jpeg" onChange={onFileChange} />
              ) : (
                <input
                  type={type}
                  required={isRequired}
                  autoComplete={type === "password" ? "current-password" : type === "email" ? "email" : undefined}
                  value={values[f] ?? ""}
                  onChange={e => setVal(f, e.target.value)}
                />
              )}
            </label>
          );
        })}
        {!isLoginForm && (
          <label className="check field--wide">
            <input type="checkbox" checked={agreed} onChange={e => setAgreed(e.target.checked)} /> I agree to the processing of my data in line with the Privacy Policy.
          </label>
        )}
        <div className="form__actions">
          <button type="submit" className="btn btn--primary" disabled={busy}>{busy ? "Sending…" : cta}</button>
          {feedback && (
            <span className="form__ok" role="status" style={feedback.ok ? undefined : { color: "#b42318" }}>
              {feedback.ok && <Icon name="check" size={18} />} {feedback.text}
            </span>
          )}
        </div>
      </form>
      {aside && (
        <aside className="form-aside">
          <h3>{aside.title}</h3>
          <Points items={aside.points} />
        </aside>
      )}
    </div>
  );
}

function Body({ b }: { b: Block }) {
  switch (b.t) {
    case "intro":
      return (
        <div className="intro">
          <div>
            <p className="intro__lead">{b.lead}</p>
            <div className="prose">{b.p.map(p => <p key={p}>{p}</p>)}</div>
          </div>
          {b.facts && <dl className="facts">{b.facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>}
        </div>
      );
    case "cards": return <Cards items={b.items} cols={b.cols} />;
    case "tabs": return <Tabs items={b.items} />;
    case "explorer": return <Explorer items={b.items} />;
    case "accordion": return <Accordion items={b.items} />;
    case "process": return <Process items={b.items} />;
    case "filter": return <Filter cats={b.cats} items={b.items} />;
    case "tiers": return <Tiers items={b.items} note={b.note} />;
    case "form": return <Form key={b.cta + b.fields.join("|")} fields={b.fields} cta={b.cta} options={b.options} aside={b.aside} />;
    case "stats":
      return (
        <div className="stats">
          {b.items.map(x => (
            <div key={x.label} className="stat">
              <span className="stat__value"><Counter to={x.value} suffix={x.suffix} /></span>
              <span className="stat__label">{x.label}</span>
              {x.text && <p>{x.text}</p>}
            </div>
          ))}
        </div>
      );
    case "columns":
      return <div className="columns">{b.items.map((c, n) => <div key={c.title} className="column"><span className="column__num">{pad(n + 1)}</span><h3>{c.title}</h3><p>{c.text}</p></div>)}</div>;
    case "list":
      return (
        <>
          <ul className="list">{b.items.map((x, i) => <li key={x}><span className="num">{pad(i + 1)}</span>{x}</li>)}</ul>
          {b.note && <p className="note">{b.note}</p>}
        </>
      );
    case "table":
      return (
        <>
          <div className="table-wrap">
            <table className="table">
              <thead><tr>{b.head.map(h => <th key={h} scope="col">{h}</th>)}</tr></thead>
              <tbody>{b.rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j} data-label={b.head[j]}>{c}</td>)}</tr>)}</tbody>
            </table>
          </div>
          {b.note && <p className="note">{b.note}</p>}
        </>
      );
    case "split":
      return (
        <div className={`split ${b.reverse ? "split--rev" : ""}`}>
          <div className="split__media"><img src={IMG[b.img].src} alt={IMG[b.img].alt} loading="lazy" /></div>
          <div>
            <div className="prose">{b.p.map(p => <p key={p}>{p}</p>)}</div>
            <Points items={b.points} />
            {b.link && <LinkBtn link={b.link} cls="btn btn--secondary" />}
          </div>
        </div>
      );
    default:
      return null;
  }
}

/* ---------- section wrapper ---------- */
/** contained = inside the inner-page main column (no full-width backgrounds). */
export default function BlockView({ b, contained = false }: { b: Block; contained?: boolean }) {
  const id = b.h ? slug(b.h) : undefined;
  // Plain function (not a component) so child state such as open tabs is kept between renders
  const wrap = (children: React.ReactNode) => (contained ? children : <div className="wrap">{children}</div>);

  if (b.t === "marquee")
    return (
      <section className={`topics ${contained ? "topics--contained" : ""}`} aria-label="Topics">
        {wrap(<>
          <span className="topics__label">Key topics</span>
          <ul>{b.items.map(x => <li key={x}>{x}</li>)}</ul>
        </>)}
      </section>
    );

  if (b.t === "feature")
    return (
      <section className={`feature ${contained ? "feature--contained" : ""}`} id={id}>
        <img className="feature__img" src={IMG[b.img].src} alt="" loading="lazy" />
        <div className={`feature__inner ${contained ? "" : "wrap"}`}>
          {b.eyebrow && <p className="eyebrow eyebrow--light">{b.eyebrow}</p>}
          {b.h && <h2 className="section-title">{b.h}</h2>}
          <blockquote>{b.quote}</blockquote>
          {b.text && <p className="feature__text">{b.text}</p>}
          {b.points && <ul className="feature__points">{b.points.map(p => <li key={p}><Icon name="check" size={16} />{p}</li>)}</ul>}
          {b.link && <LinkBtn link={b.link} cls="btn btn--accent" />}
        </div>
      </section>
    );

  return (
    <section id={id} className={`section tone-${b.tone ?? "white"} ${contained ? "section--contained" : ""}`}>
      {wrap(<>
        {(b.h || b.eyebrow) && (
          <div className="section__head">
            {b.eyebrow && <p className="eyebrow">{b.eyebrow}</p>}
            {b.h && <h2 className="section-title">{b.h}</h2>}
            {b.d && <p className="lead">{b.d}</p>}
          </div>
        )}
        <Body b={b} />
      </>)}
    </section>
  );
}
