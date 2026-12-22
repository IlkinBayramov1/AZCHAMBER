"use client";

import Select from "../ui/Select";
import { useEffect, useId, useRef, useState } from "react";
import type React from "react";
import RouterLink from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { href } from "../../app/routes";
import { IMG } from "../../data/images";
import { formatDate, slug } from "../../utils";
import { submitForm, submitNewsletter } from "../../api/forms.api";
import type { FormCategory } from "../../api/forms.api";
import { getPublicDocuments, getPublicFaqs, getPublicMembershipPlans, getPublicPartners, getPublicServices } from "../../api/public.api";
import type { PublicDocumentItem, PublicPartnerItem } from "../../api/public.api";
import { useAuth } from "../../app/providers";
import type { Block, Card, Link, Panel } from "../../types";
import Icon from "../ui/Icon";
import "./Blocks.css";

const isLong = (f: string) =>
  /description|message|proposal|information|reason|objective|benefits|experience|network|sought|requirements|details/i.test(f);

const inputType = (f: string) =>
  /upload/i.test(f)
    ? "file"
    : /email/i.test(f)
      ? "email"
      : /password/i.test(f)
        ? "password"
        : /phone/i.test(f)
          ? "tel"
          : /date/i.test(f)
            ? "date"
            : /website/i.test(f)
              ? "url"
              : "text";

function LinkBtn({ link, cls = "link-arrow" }: { link: Link; cls?: string }) {
  return (
    <RouterLink href={href(link[1], link[2])} className={cls}>
      <span>{link[0]}</span>
      <Icon name="arrow" size={16} />
    </RouterLink>
  );
}

function Points({ items }: { items?: string[] }) {
  return items?.length ? (
    <ul className="points">
      {items.map((p) => (
        <li key={p}>
          <Icon name="check" size={16} />
          <span>{p}</span>
        </li>
      ))}
    </ul>
  ) : null;
}

/* ---------- Animated Counter ---------- */
function Counter({ to, suffix = "" }: { to: number; suffix?: string }) {
  const [v, setV] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const t0 = performance.now();
        const dur = 1200;
        const tick = (t: number) => {
          const k = Math.min(1, (t - t0) / dur);
          setV(Math.round(to * (1 - Math.pow(1 - k, 3))));
          if (k < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      },
      { threshold: 0.4 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [to]);

  return (
    <span ref={ref}>
      {v}
      {suffix}
    </span>
  );
}

/* ---------- Block Renderers ---------- */
function Cards({ items, cols = 3 }: { items: Card[]; cols?: number }) {
  return (
    <div className={`cards cards--${cols}`}>
      {items.map((c) => (
        <article key={c.title} className={`card ${c.img ? "card--img" : ""}`}>
          {c.img && (
            <div className="card__media">
              <img src={IMG[c.img].src} alt={IMG[c.img].alt} loading="lazy" />
            </div>
          )}
          <div className="card__body">
            {c.icon && (
              <span className="card__icon" aria-hidden="true">
                <Icon name={c.icon} size={20} />
              </span>
            )}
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

/* ---------- Interactive Pathway Directory ---------- */
function Tabs({ items }: { items: Panel[] }) {
  const [i, setI] = useState(0);
  const uid = useId();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  if (!items.length) return null;
  const p = items[i] ?? items[0];

  const onKey = (e: React.KeyboardEvent) => {
    const last = items.length - 1;
    const next =
      e.key === "ArrowRight" ? (i === last ? 0 : i + 1)
      : e.key === "ArrowLeft" ? (i === 0 ? last : i - 1)
      : e.key === "Home" ? 0
      : e.key === "End" ? last
      : null;
    if (next === null) return;
    e.preventDefault();
    setI(next);
    refs.current[next]?.focus();
  };

  return (
    <div className="tabs">
      <div className="tabs__list" role="tablist" onKeyDown={onKey}>
        {items.map((t, n) => (
          <button
            key={t.label}
            ref={(el) => { refs.current[n] = el; }}
            type="button"
            role="tab"
            id={`${uid}-tab-${n}`}
            aria-selected={n === i}
            aria-controls={`${uid}-panel`}
            tabIndex={n === i ? 0 : -1}
            className="tabs__tab"
            onClick={() => setI(n)}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div id={`${uid}-panel`} role="tabpanel" aria-labelledby={`${uid}-tab-${i}`} className="tabs__panel" tabIndex={0}>
        {p.img && <img className="tabs__img" src={IMG[p.img].src} alt={IMG[p.img].alt} loading="lazy" />}
        <div className="tabs__text">
          {p.tag && <span className="tag">{p.tag}</span>}
          <h3>{p.title}</h3>
          <p>{p.text}</p>
        </div>
        {p.points.length > 0 && (
          <div className="tabs__points">
            <h4>Includes</h4>
            <Points items={p.points} />
          </div>
        )}
      </div>
    </div>
  );
}

function Explorer({ items, dynamicServices }: { items: Panel[]; dynamicServices?: boolean }) {
  const [list, setList] = useState(items);
  const [i, setI] = useState(0);
  const uid = useId();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    if (!dynamicServices) return;
    let active = true;
    getPublicServices()
      .then((res) => {
        if (!active) return;
        setList(
          res.services.map((s) => ({
            label: s.label,
            title: s.title,
            tag: s.tag ?? undefined,
            text: s.description,
            points: s.points,
            link: [s.ctaLabel, s.ctaHref],
          }))
        );
        setI(0);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [dynamicServices]);

  if (!list.length) {
    return dynamicServices ? <p className="note">No published services are available at this time.</p> : null;
  }
  const safeIndex = Math.min(i, list.length - 1);
  const p = list[safeIndex] ?? list[0];

  const onKey = (e: React.KeyboardEvent) => {
    const last = list.length - 1;
    const next =
      e.key === "ArrowDown" ? (safeIndex === last ? 0 : safeIndex + 1)
      : e.key === "ArrowUp" ? (safeIndex === 0 ? last : safeIndex - 1)
      : e.key === "Home" ? 0
      : e.key === "End" ? last
      : null;
    if (next === null) return;
    e.preventDefault();
    setI(next);
    refs.current[next]?.focus();
  };

  return (
    <div className="explorer">
      <div className="explorer__layout">
        {/* Narrow containers: a dropdown instead of a long list of buttons */}
        <div className="explorer__select">
          <label htmlFor={`${uid}-select`} className="field__label">Select an item</label>
          <Select
            id={`${uid}-select`}
            value={String(safeIndex)}
            onChange={(v) => setI(Number(v))}
            options={list.map((t, n) => ({ value: String(n), label: t.label }))}
          />
        </div>

        <div className="explorer__list" role="tablist" aria-orientation="vertical" onKeyDown={onKey}>
          {list.map((t, n) => (
            <button
              key={t.label}
              ref={(el) => { refs.current[n] = el; }}
              type="button"
              role="tab"
              id={`${uid}-tab-${n}`}
              aria-selected={n === safeIndex}
              aria-controls={`${uid}-panel`}
              tabIndex={n === safeIndex ? 0 : -1}
              onClick={() => setI(n)}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div id={`${uid}-panel`} className="explorer__panel" role="tabpanel" aria-labelledby={`${uid}-tab-${safeIndex}`}>
          {p.img && <img className="explorer__img" src={IMG[p.img].src} alt={IMG[p.img].alt} loading="lazy" />}
          <div className="explorer__body">
            {p.tag && <span className="tag">{p.tag}</span>}
            <h3>{p.title}</h3>
            <p>{p.text}</p>
            <Points items={p.points} />
            {p.link && <LinkBtn link={p.link} />}
          </div>
        </div>
      </div>
    </div>
  );
}

function AccordionList({ list }: { list: [string, string][] }) {
  const [open, setOpen] = useState<number | null>(null);
  const uid = useId();
  return (
    <div className="accordion">
      {list.map(([q, a], n) => (
        <div key={`${q}-${n}`} className={`acc ${open === n ? "is-open" : ""}`}>
          <h3 className="acc__heading">
            <button
              type="button"
              id={`${uid}-q-${n}`}
              aria-expanded={open === n}
              aria-controls={`${uid}-a-${n}`}
              onClick={() => setOpen(open === n ? null : n)}
            >
              <span>{q}</span>
              <span className="acc__icon" aria-hidden="true" />
            </button>
          </h3>
          <div className="acc__body" id={`${uid}-a-${n}`} role="region" aria-labelledby={`${uid}-q-${n}`}>
            <div>
              <p>{a}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function AccordionSection({ b, contained }: { b: Extract<Block, { t: "accordion" }>; contained: boolean }) {
  const [list, setList] = useState<[string, string][]>(b.items);
  const id = b.h ? slug(b.h) : undefined;
  const wrap = (children: React.ReactNode) => (contained ? children : <div className="wrap">{children}</div>);

  useEffect(() => {
    if (!b.faqPage) return;
    let active = true;
    getPublicFaqs(b.faqPage)
      .then((res) => {
        if (!active) return;
        setList(res.faqs.map((f) => [f.question, f.answer]));
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [b.faqPage]);

  if (!list.length) return null;

  return (
    <section id={id} className={`section tone-${b.tone ?? "white"} ${contained ? "section--contained" : ""}`}>
      {wrap(
        <>
          {b.h && (
            <div className="section__head">
              <div>
                <h2 className="section__title">{b.h}</h2>
                {b.d && <p className="section__intro">{b.d}</p>}
              </div>
            </div>
          )}
          <AccordionList list={list} />
        </>
      )}
    </section>
  );
}

function Process({ items }: { items: { title: string; text: string }[] }) {
  const [i, setI] = useState(0);
  if (!items.length) return null;
  const last = items.length - 1;

  return (
    <div className="process">
      <ol className="process__track" style={{ ["--p" as string]: String(i / Math.max(1, last)) }}>
        {items.map((s, n) => (
          <li key={s.title}>
            <button
              type="button"
              className={`process__step ${n <= i ? "is-done" : ""} ${n === i ? "is-active" : ""}`}
              onClick={() => setI(n)}
              aria-current={n === i ? "step" : undefined}
            >
              <span className="process__dot" aria-hidden="true">{n + 1}</span>
              <span className="process__title">{s.title}</span>
            </button>
          </li>
        ))}
      </ol>
      <div className="process__detail">
        {/* Every stage is rendered in the same grid cell; only the current one is visible.
            The panel therefore always has the height of the longest stage and the buttons never move. */}
        <div className="process__stages">
          {items.map((s, n) => (
            <div key={s.title} className="process__stage" aria-hidden={n !== i} data-active={n === i}>
              <span className="process__count">Stage {n + 1} of {items.length}</span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </div>
          ))}
        </div>
        <div className="process__nav">
          <button type="button" className="btn btn--secondary btn--sm process__btn" disabled={i === 0} onClick={() => setI(i - 1)}>
            <Icon name="prev" size={16} />
            Previous
          </button>
          <button type="button" className="btn btn--primary btn--sm process__btn" disabled={i === last} onClick={() => setI(i + 1)}>
            Next stage
            <Icon name="next" size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}

function Filter({
  cats,
  items,
}: {
  cats: string[];
  items: { cat: string; title: string; text: string; meta?: string }[];
}) {
  const searchParams = useSearchParams();
  const [c, setC] = useState("All");
  const [q, setQ] = useState(() => searchParams?.get("q") ?? "");

  useEffect(() => {
    const paramQ = searchParams?.get("q");
    if (paramQ != null) setQ(paramQ);
  }, [searchParams]);

  const shown = items.filter(
    (x) =>
      (c === "All" || x.cat === c) &&
      (x.title + x.text).toLowerCase().includes(q.toLowerCase())
  );

  return (
    <div className="filter">
      <div className="filter__bar">
        <div className="chips" role="group" aria-label="Filter by category">
          {["All", ...cats].map((x) => (
            <button
              key={x}
              type="button"
              className={x === c ? "is-active" : ""}
              aria-pressed={x === c}
              onClick={() => setC(x)}
            >
              {x}
            </button>
          ))}
        </div>
        <label className="search">
          <span className="visually-hidden">Search these items</span>
          <Icon name="search" size={18} />
          <input type="search" placeholder="Search" value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
      </div>
      <p className="filter__count" aria-live="polite">
        Showing {shown.length} of {items.length}
      </p>

      <div className="filter__grid">
        {shown.map((x) => (
          <article key={x.title} className="fitem">
            <span className="tag">{x.cat}</span>
            <h3>{x.title}</h3>
            <p>{x.text}</p>
            {x.meta && <span className="fitem__meta">{x.meta}</span>}
          </article>
        ))}
        {!shown.length && <p className="empty">Nothing matches this filter. Choose another category or clear the search.</p>}
      </div>
    </div>
  );
}

function Tiers({
  items,
  note,
  dynamic,
}: {
  items: { name: string; tag: string; for: string; points: string[]; featured?: boolean; priceLabel?: string }[];
  note?: string;
  dynamic?: boolean;
}) {
  const [list, setList] = useState(items);

  useEffect(() => {
    if (!dynamic) return;
    let active = true;
    getPublicMembershipPlans()
      .then((res) => {
        if (!active) return;
        setList(
          res.plans.map((p) => ({
            name: p.name,
            tag: p.tag,
            for: p.audience,
            points: p.benefits,
            featured: p.featured,
            priceLabel: p.priceLabel ?? undefined,
          }))
        );
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [dynamic]);

  return (
    <>
      {list.length ? (
        <ul className="tiers">
          {list.map((t) => (
            <li key={t.name} className={`tier${t.featured ? " tier--featured" : ""}`}>
              <div className="tier__head">
                <h3>{t.name}</h3>
                <span className="tier__tag">{t.tag}</span>
                {t.priceLabel && <span className="tier__price">{t.priceLabel}</span>}
              </div>
              <div className="tier__body">
                <p className="tier__for">{t.for}</p>
                <Points items={t.points} />
              </div>
              <RouterLink
                href={`/apply?tier=${encodeURIComponent(t.name)}`}
                className="btn btn--secondary btn--sm tier__apply"
              >
                Apply<span className="visually-hidden"> for {t.name} membership</span>
              </RouterLink>
            </li>
          ))}
        </ul>
      ) : (
        <p className="note">No membership plans are published at this time.</p>
      )}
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

type FormProps = {
  fields: string[];
  groups?: [string, string[]][];
  required?: string[];
  cta: string;
  options?: Record<string, string[]>;
  aside?: { title: string; points: string[]; note?: string };
  /** Values chosen outside the form (e.g. category tiles), sent with the form fields */
  extra?: Record<string, string>;
  /** Extra check before sending: return a message to stop and show it */
  validate?: () => string | null;
};

export function Form({ fields, groups, required, cta, options, aside, extra, validate }: FormProps) {
  const router = useRouter();
  const { login } = useAuth();
  const searchParams = useSearchParams();
  const uid = useId();
  const sets: [string, string[]][] = groups?.length ? groups : [["", fields]];
  const all = sets.flatMap(([, f]) => f);
  const isLoginForm = all.length === 2 && all[0] === "Email" && all[1] === "Password";
  const isNewsletter = /subscribe/i.test(cta) && all.includes("Email");
  const isRequired = (f: string) =>
    required ? required.includes(f) : inputType(f) === "email" || inputType(f) === "password" || /name|subject|message/i.test(f);

  const [values, setValues] = useState<Record<string, string>>({});
  const [files, setFiles] = useState<Record<string, File | undefined>>({});
  const [fileKey, setFileKey] = useState(0);
  const [agreed, setAgreed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  // Preselect a choice from the address, e.g. /services?service-category=Training%20%26%20Education
  // or /membership?tier=SME
  useEffect(() => {
    if (!options) return;
    const picked: Record<string, string> = {};
    for (const f of all) {
      const v = searchParams?.get(slug(f)) ?? (/membership type/i.test(f) ? searchParams?.get("tier") : null);
      if (v && options[f]?.includes(v)) picked[f] = v;
    }
    if (Object.keys(picked).length) setValues((prev) => ({ ...prev, ...picked }));
  }, [searchParams, options]); // eslint-disable-line react-hooks/exhaustive-deps

  const setVal = (field: string, val: string) => setValues((prev) => ({ ...prev, [field]: val }));

  const onFileChange = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.size > MAX_FILE_BYTES) {
      setFeedback({ ok: false, text: `"${file.name}" is larger than 5 MB. Choose a smaller file.` });
      e.target.value = "";
      return;
    }
    setFeedback(null);
    setFiles((prev) => ({ ...prev, [field]: file }));
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    const invalid = validate?.();
    if (invalid) {
      setFeedback({ ok: false, text: invalid });
      return;
    }
    if (!isLoginForm && !agreed) {
      setFeedback({ ok: false, text: "Confirm that you agree to the privacy policy to continue." });
      return;
    }
    setBusy(true);
    try {
      if (isLoginForm) {
        const user = await login(values["Email"] ?? "", values["Password"] ?? "");
        router.push(user.role === "ADMIN" || user.role === "COUNTRY_ADMIN" ? "/admin" : "/portal");
        return;
      }
      if (isNewsletter) {
        const res = await submitNewsletter(values["Email"] ?? "", values["Interests"]);
        setFeedback({ ok: true, text: res.message });
      } else {
        const res = await submitForm(detectCategory(cta, all), { ...extra, ...values }, Object.values(files).filter((f): f is File => !!f));
        setFeedback({ ok: true, text: res.message });
        setFiles({});
        setFileKey((k) => k + 1);
      }
      setValues({});
      setAgreed(false);
    } catch (err) {
      setFeedback({ ok: false, text: err instanceof Error ? err.message : "Submission failed. Try again in a few minutes." });
    } finally {
      setBusy(false);
    }
  };

  const control = (f: string) => {
    const id = `${uid}-${slug(f)}`;
    const type = inputType(f);
    const req = isRequired(f);
    const label = f.replace(/ \(upload\)$/i, "");
    return (
      <div key={f} className={`field ${isLong(f) || type === "file" ? "field--wide" : ""}`}>
        <label htmlFor={id} className="field__label">
          {label}
          {!req && !isLoginForm && <span className="field__optional"> (optional)</span>}
        </label>
        {type === "file" && <span className="field__hint" id={`${id}-hint`}>PDF, Word, PNG or JPG, up to 5 MB</span>}
        {options?.[f] ? (
          <Select id={id} value={values[f] ?? ""} required={req} onChange={(v) => setVal(f, v)} options={options[f]} />
        ) : isLong(f) ? (
          <textarea id={id} className="input input--area" rows={4} required={req} value={values[f] ?? ""} onChange={(e) => setVal(f, e.target.value)} />
        ) : type === "file" ? (
          <input
            key={fileKey}
            id={id}
            type="file"
            className="input input--file"
            aria-describedby={`${id}-hint`}
            accept=".pdf,.doc,.docx,.png,.jpg,.jpeg"
            onChange={onFileChange(f)}
          />
        ) : (
          <input
            id={id}
            type={type}
            className="input"
            required={req}
            autoComplete={type === "password" ? "current-password" : type === "email" ? "email" : type === "tel" ? "tel" : undefined}
            value={values[f] ?? ""}
            onChange={(e) => setVal(f, e.target.value)}
          />
        )}
      </div>
    );
  };

  return (
    <div className={`form-wrap ${aside ? "form-wrap--aside" : ""}`}>
      <form className="form" onSubmit={onSubmit}>
        {sets.map(([legend, list]) =>
          legend ? (
            <fieldset key={legend} className="form__group">
              <legend>{legend}</legend>
              <div className="form__grid">{list.map(control)}</div>
            </fieldset>
          ) : (
            <div key="all" className="form__grid">{list.map(control)}</div>
          )
        )}

        {!isLoginForm && (
          <label className="check">
            <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
            <span>
              I agree to AZCHAM processing these details under the{" "}
              <a href="/documents/privacy-policy.pdf" target="_blank" rel="noopener">privacy policy</a>.
            </span>
          </label>
        )}

        <div className="form__actions">
          <button type="submit" className="btn btn--primary" disabled={busy}>
            {busy && <span className="spinner" aria-hidden="true" />}
            {busy ? "Sending" : cta}
          </button>
        </div>
        <div aria-live="polite">
          {feedback && (
            <p className={`status ${feedback.ok ? "status--ok" : "status--err"}`}>
              {feedback.ok && <Icon name="check" size={16} />}
              <span>{feedback.text}</span>
            </p>
          )}
        </div>
      </form>

      {aside && (
        <aside className="form-aside">
          <h3>{aside.title}</h3>
          <Points items={aside.points} />
          {aside.note && <p className="form-aside__note">{aside.note}</p>}
        </aside>
      )}
    </div>
  );
}

function formatDocMeta(category?: string, bytes?: number) {
  const size =
    bytes && bytes > 0
      ? bytes < 1024 * 1024
        ? `${Math.max(1, Math.round(bytes / 1024))} KB`
        : `${(bytes / (1024 * 1024)).toFixed(1)} MB`
      : null;
  return [category, size ?? "PDF"].filter(Boolean).join(" · ");
}

function DocumentsList({ items, note }: { items: string[]; note?: string }) {
  const [remoteDocs, setRemoteDocs] = useState<PublicDocumentItem[] | null>(null);

  useEffect(() => {
    let active = true;
    getPublicDocuments()
      .then((res) => {
        if (!active) return;
        setRemoteDocs(res.documents);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  const docs =
    remoteDocs !== null
      ? remoteDocs.map((d) => ({
          key: d.id,
          title: d.title,
          href: d.downloadUrl || "#",
          fileName: d.fileName,
          meta: formatDocMeta(d.category, d.fileSizeBytes),
        }))
      : items.map((x) => ({
          key: x,
          title: x,
          href: `/documents/${slug(x)}.pdf`,
          fileName: `AZCHAM - ${x}.pdf`,
          meta: "PDF",
        }));

  return (
    <>
      {docs.length ? (
        <ul className="docs">
          {docs.map((doc) => (
            <li key={doc.key}>
              <a href={doc.href} download={doc.fileName} className="doc">
                <span className="doc__icon" aria-hidden="true">
                  <Icon name="doc" size={20} />
                </span>
                <span className="doc__name">{doc.title}</span>
                <span className="doc__meta">{doc.meta}</span>
                <Icon name="download" size={18} className="doc__dl" />
                <span className="visually-hidden"> (download PDF)</span>
              </a>
            </li>
          ))}
        </ul>
      ) : (
        <p className="note">No published documents are available at this time.</p>
      )}
      {note && <p className="note">{note}</p>}
    </>
  );
}

function partnerInitials(name: string) {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() ?? "")
      .join("") || "AZ"
  );
}

function PartnersList({ emptyText, link }: { emptyText?: string; link?: Link }) {
  const [partners, setPartners] = useState<PublicPartnerItem[] | null>(null);
  const [activeCat, setActiveCat] = useState("All");

  useEffect(() => {
    let active = true;
    getPublicPartners()
      .then((res) => {
        if (active) setPartners(res.partners);
      })
      .catch(() => {
        if (active) setPartners([]);
      });
    return () => {
      active = false;
    };
  }, []);

  if (partners === null) {
    return <p className="note">Loading confirmed partners…</p>;
  }

  if (!partners.length) {
    return (
      <div className="partners-empty">
        <p>
          {emptyText ??
            "No confirmed partners are listed yet. Once cooperation agreements are signed, partner organisations will appear here."}
        </p>
        {link && <LinkBtn link={link} cls="btn btn--secondary" />}
      </div>
    );
  }

  const cats = Array.from(new Set(partners.map((p) => p.category)));
  const filtered = activeCat === "All" ? partners : partners.filter((p) => p.category === activeCat);

  return (
    <>
      {cats.length > 1 && (
        <div className="filter__bar partners__bar">
          <div className="chips" role="tablist" aria-label="Filter partners by category">
            {["All", ...cats].map((c) => (
              <button
                key={c}
                type="button"
                role="tab"
                aria-selected={activeCat === c}
                className={activeCat === c ? "is-active" : undefined}
                onClick={() => setActiveCat(c)}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="partners-grid">
        {filtered.map((p) => {
          const signed =
            p.signedDate && /^\d{4}-\d{2}-\d{2}$/.test(p.signedDate) ? formatDate(p.signedDate) : p.signedDate;
          const meta = [p.country, p.agreementType, signed ? `Signed ${signed}` : null].filter(Boolean).join(" · ");
          return (
            <article key={p.id} className="partner-card">
              <div className="partner-card__head">
                {p.logoUrl ? (
                  <div className="partner-card__logo">
                    <img src={p.logoUrl} alt={`${p.name} logo`} loading="lazy" decoding="async" />
                  </div>
                ) : (
                  <div className="partner-card__monogram" aria-hidden="true">
                    {partnerInitials(p.name)}
                  </div>
                )}
                <div className="partner-card__title">
                  <span className="tag">{p.category}</span>
                  <h3>{p.name}</h3>
                </div>
              </div>
              {meta && <p className="partner-card__meta">{meta}</p>}
              {p.description && <p className="partner-card__desc">{p.description}</p>}
              {p.website && (
                <a
                  href={p.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-arrow partner-card__link"
                >
                  <span>Visit website</span>
                  <Icon name="arrow" size={16} />
                </a>
              )}
            </article>
          );
        })}
      </div>
    </>
  );
}

function Body({ b }: { b: Block }) {
  switch (b.t) {
    case "intro":
      return (
        <div className={`intro ${b.img ? "intro--media" : ""}`}>
          <div className="intro__copy">
            <p className="intro__lead">{b.lead}</p>
            <div className="prose">
              {b.p.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
            {b.facts && (
              <div className="intro__meta">
                {b.facts.map(([k, v]) => (
                  <div key={k} className="intro__meta-item">
                    <span>{k}</span>
                    <strong>{v}</strong>
                  </div>
                ))}
              </div>
            )}
          </div>
          {b.img && (
            <div className="intro__visual">
              <img src={IMG[b.img].src} alt={IMG[b.img].alt} loading="lazy" />
            </div>
          )}
        </div>
      );
    case "cards":
      return <Cards items={b.items} cols={b.cols} />;
    case "tabs":
      return <Tabs items={b.items} />;
    case "explorer":
      return <Explorer items={b.items} dynamicServices={b.dynamicServices} />;
    case "accordion":
      return <AccordionList list={b.items} />;
    case "process":
      return <Process items={b.items} />;
    case "filter":
      return <Filter cats={b.cats} items={b.items} />;
    case "partners":
      return <PartnersList emptyText={b.emptyText} link={b.link} />;
    case "tiers":
      return <Tiers items={b.items} note={b.note} dynamic={b.dynamic} />;
    case "form":
      return (
        <Form
          key={b.cta + b.fields.join("|")}
          fields={b.fields}
          groups={b.groups}
          required={b.required}
          cta={b.cta}
          options={b.options}
          aside={b.aside}
        />
      );
    case "stats":
      return (
        <div className="stats">
          {b.items.map((x) => (
            <div key={x.label} className="stat">
              <span className="stat__value">
                <Counter to={x.value} suffix={x.suffix} />
              </span>
              <span className="stat__label">{x.label}</span>
              {x.text && <p>{x.text}</p>}
            </div>
          ))}
        </div>
      );
    case "columns":
      return (
        <>
          <div className="columns">
            {b.items.map((c, n) => (
              <div key={c.title} className="column">
                <span className="column__num" aria-hidden="true">{n + 1}</span>
                <h3>{c.title}</h3>
                <p>{c.text}</p>
              </div>
            ))}
          </div>
          {b.link && (
            <p className="columns__cta">
              <LinkBtn link={b.link} cls="btn btn--primary" />
            </p>
          )}
        </>
      );
    case "list":
      if (b.files) return <DocumentsList items={b.items} note={b.note} />;
      return (
        <>
          <ul className="list">
            {b.items.map((x, i) => (
              <li key={x}>
                <span className="num">{i + 1}.</span>
                <span>{x}</span>
              </li>
            ))}
          </ul>
          {b.note && <p className="note">{b.note}</p>}
        </>
      );
    case "table":
      return (
        <>
          <div className="table-wrap">
            <table className={`table ${b.rows.some((r) => r.includes("✓")) ? "table--marks" : ""}`}>
              <thead>
                <tr>
                  {b.head.map((h) => (
                    <th key={h} scope="col">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {b.rows.map((r, i) => (
                  <tr key={i}>
                    {r.map((c, j) =>
                      j === 0 ? (
                        <th key={j} scope="row">{c}</th>
                      ) : (
                        <td key={j} data-label={b.head[j]} className={c === "✓" || c === "—" ? "table__mark" : undefined}>
                          {c === "✓" ? (
                            <>
                              <Icon name="check" size={18} className="table__yes" />
                              <span className="visually-hidden">Included</span>
                            </>
                          ) : c === "—" ? (
                            <>
                              <span className="table__no" aria-hidden="true">—</span>
                              <span className="visually-hidden">Not included</span>
                            </>
                          ) : b.head[j] === "Status" ? (
                            <span className={`table__status table__status--${c.split(/\W/)[0].toLowerCase()}`}>{c}</span>
                          ) : (
                            c
                          )}
                        </td>
                      )
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {b.note && <p className="note">{b.note}</p>}
        </>
      );
    case "profile":
      return (
        <div className="profile">
          <div className="profile__top">
            <figure className="profile__media">
              <img src={IMG[b.img].src} alt={IMG[b.img].alt} loading="lazy" decoding="async" />
              {b.caption && <figcaption>{b.caption}</figcaption>}
            </figure>
            <div className="profile__story">
              <p className="profile__lead">{b.lead}</p>
              <div className="prose">
                {b.p.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
            </div>
          </div>
          <dl className="profile__figures">
            {b.figures.map((f) => (
              <div className="profile__figure" key={f.label}>
                <dt>{f.label}</dt>
                <dd className="profile__value">{f.value}</dd>
                <dd className="profile__note">{f.text}</dd>
              </div>
            ))}
          </dl>
          <ul className="profile__facts">
            {b.facts.map((f) => (
              <li key={f.title}>
                <span className="profile__icon"><Icon name={f.icon} size={22} /></span>
                <div>
                  <h3>{f.title}</h3>
                  <p>{f.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      );
    case "split":
      return (
        <div className={`split ${b.reverse ? "split--rev" : ""}`}>
          <div className="split__media">
            <img src={IMG[b.img].src} alt={IMG[b.img].alt} loading="lazy" />
          </div>
          <div className="split__body">
            <div className="prose">
              {b.p.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
            <Points items={b.points} />
            {b.link && <LinkBtn link={b.link} cls="btn btn--secondary" />}
          </div>
        </div>
      );
    default:
      return null;
  }
}

export default function BlockView({
  b,
  contained = false,
}: {
  b: Block;
  contained?: boolean;
}) {
  const id = b.h ? slug(b.h) : undefined;
  const wrap = (children: React.ReactNode) =>
    contained ? children : <div className="wrap">{children}</div>;

  if (b.t === "marquee") return null;

  if (b.t === "accordion") return <AccordionSection b={b} contained={contained} />;

  if (b.t === "feature")
    return (
      <section className={`feature ${contained ? "feature--contained" : ""}`} id={id}>
        <img className="feature__img" src={IMG[b.img].src} alt="" loading="lazy" decoding="async" />
        <div className="feature__scrim" aria-hidden="true" />
        <div className={`feature__inner ${contained ? "" : "wrap"}`}>
          {b.h && <h2 className="section__title">{b.h}</h2>}
          <blockquote>{b.quote}</blockquote>
          {b.text && <p className="feature__text">{b.text}</p>}
          {b.points && (
            <ul className="feature__points">
              {b.points.map((p) => (
                <li key={p}>
                  <Icon name="check" size={16} />
                  <span>{p}</span>
                </li>
              ))}
            </ul>
          )}
          {b.link && <LinkBtn link={b.link} cls="btn btn--accent" />}
        </div>
      </section>
    );

  return (
    <section
      id={id}
      className={`section tone-${b.tone ?? "white"} ${contained ? "section--contained" : ""}`}
    >
      {wrap(
        <>
          {b.h && (
            <div className="section__head">
              <div>
                <h2 className="section__title">{b.h}</h2>
                {b.d && <p className="section__intro">{b.d}</p>}
              </div>
            </div>
          )}
          <Body b={b} />
        </>
      )}
    </section>
  );
}