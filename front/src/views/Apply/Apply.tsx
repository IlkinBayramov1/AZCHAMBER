"use client";

import { useEffect, useRef, useState } from "react";
import type { DragEvent, FormEvent, ReactNode } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { href } from "../../app/routes";
import { submitForm } from "../../api/forms.api";
import { getPublicMembershipPlans } from "../../api/public.api";
import { COUNTRIES } from "../../data/countries";
import Icon from "../../components/ui/Icon";
import type { IconName } from "../../components/ui/Icon";
import PageMeta from "../../components/ui/PageMeta";
import Select from "../../components/ui/Select";
import { s, slug } from "../../utils";
import "./Apply.css";

/* ---------- Options ---------- */

const DEFAULT_TIERS: { name: string; icon: IconName; for: string }[] = [
  { name: "Individual", icon: "users", for: "Entrepreneurs, consultants and specialists" },
  { name: "SME", icon: "briefcase", for: "Small and medium-sized businesses" },
  { name: "Corporate", icon: "building", for: "Medium-sized and large companies" },
  { name: "International", icon: "globe", for: "Companies from other countries active in Hungary or Azerbaijan" },
  { name: "Institutional", icon: "handshake", for: "Associations, universities and institutions" },
];
const PLAN_ICONS = new Set<string>(["users", "briefcase", "building", "globe", "handshake", "shield", "network", "chart", "book", "scale"]);
const TITLES = s("Mr.|Ms.|Mrs.|Dr.");
const INDUSTRIES = s("Energy & renewables|Oil & gas services|Agriculture & food|Water management|Pharmaceuticals & healthcare|ICT|Logistics & transport|Construction & engineering|Manufacturing & machinery|Education|Tourism|Finance|Professional services|Other");
const SIZES = s("1–9 employees|10–49 employees|50–249 employees|250+ employees");

const STEPS = [
  { title: "Company", heading: "Company information", text: "Basic details about your organisation. The description appears in the member directory if your application is approved." },
  { title: "Contact person", heading: "Contact person", text: "The person we contact about this application." },
  { title: "Representatives", heading: "Representatives", text: "The people who represent your organisation in AZCHAM." },
  { title: "Parent company", heading: "Group or parent company", text: "Tell us if your organisation belongs to a group or has a parent company, in any country." },
  { title: "Documents", heading: "Documents", text: "Upload the documents now, or send them later." },
  { title: "Final details", heading: "Final details", text: "Senior management, membership category and declarations." },
];

const MAX_BYTES = 5 * 1024 * 1024;
const UPLOADS = [
  { key: "Company logo", hint: "PNG or JPG, up to 5 MB", accept: ".png,.jpg,.jpeg", required: true },
  { key: "Registration certificate", hint: "Company register extract from your country of registration. PDF or JPG, up to 5 MB", accept: ".pdf,.jpg,.jpeg,.png", required: true },
  { key: "Company profile", hint: "Presentation or brochure. PDF, up to 5 MB", accept: ".pdf", required: false },
  { key: "Representative photo", hint: "For the member directory. JPG or PNG, up to 5 MB", accept: ".jpg,.jpeg,.png", required: false },
];

const DRAFT_KEY = "azc_application_draft";
type Values = Record<string, string>;

const loadDraft = (): Values => {
  try {
    return JSON.parse(sessionStorage.getItem(DRAFT_KEY) ?? "{}");
  } catch {
    return {};
  }
};

const sizeText = (b: number) => (b > 1024 * 1024 ? `${(b / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);

/* ---------- Page ---------- */

/** Membership application (/apply): six steps, then one submission. ?tier=SME preselects the category. */
export default function Apply() {
  const params = useSearchParams();
  const fromLink = params?.get("tier") ?? "";

  const [tiers, setTiers] = useState(DEFAULT_TIERS);
  const [values, setValues] = useState<Values>(() =>
    DEFAULT_TIERS.some((t) => t.name === fromLink) ? { "Membership category": fromLink } : ({} as Values)
  );
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const draft = loadDraft();
    if (DEFAULT_TIERS.some((t) => t.name === fromLink)) draft["Membership category"] = fromLink;
    if (Object.keys(draft).length) setValues((prev) => ({ ...draft, ...prev }));
    setHydrated(true);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    let active = true;
    getPublicMembershipPlans()
      .then((res) => {
        if (!active || !res.plans.length) return;
        setTiers(
          res.plans.map((p) => ({
            name: p.name,
            icon: (PLAN_ICONS.has(p.iconName) ? p.iconName : "briefcase") as IconName,
            for: p.tag || p.audience,
          }))
        );
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);
  const [files, setFiles] = useState<Record<string, File | undefined>>({});
  const [fileErrors, setFileErrors] = useState<Record<string, string>>({});
  const [step, setStep] = useState(0);
  const [reached, setReached] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const top = useRef<HTMLElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const first = useRef(true);

  // Keep a draft for this browser tab, so a reload does not lose typed details (files are not kept)
  useEffect(() => {
    if (!hydrated) return;
    try {
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify(values));
    } catch {
      /* storage unavailable */
    }
  }, [values, hydrated]);

  // A new ?tier= link while on the page updates the category
  useEffect(() => {
    if (fromLink && tiers.some((t) => t.name === fromLink)) {
      setValues((v) => ({ ...v, "Membership category": fromLink }));
    }
  }, [fromLink, tiers]);

  // On step change: bring the progress bar into view and move focus to the step heading
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const y = (top.current?.getBoundingClientRect().top ?? 0) + window.scrollY - 16;
    if (window.scrollY > y) window.scrollTo({ top: y, behavior: "smooth" });
    heading.current?.focus({ preventScroll: true });
  }, [step, done]);

  const v = (k: string) => values[k] ?? "";
  const set = (k: string, val: string) => setValues((prev) => ({ ...prev, [k]: val }));
  const later = v("Upload documents later") === "Yes";

  const goTo = (n: number) => {
    setError("");
    setStep(n);
    setReached((r) => Math.max(r, n));
  };

  const checkFiles = () => {
    if (later) return true;
    const errs: Record<string, string> = {};
    for (const u of UPLOADS) if (u.required && !files[u.key]) errs[u.key] = `Upload the ${u.key.toLowerCase()}, or choose to send documents later.`;
    setFileErrors(errs);
    return !Object.keys(errs).length;
  };

  const onNext = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    if (STEPS[step].title === "Documents" && !checkFiles()) return;
    if (STEPS[step].title === "Final details" && !v("Membership category")) {
      setError("Choose a membership category.");
      return;
    }
    if (step < STEPS.length - 1) {
      goTo(step + 1);
      return;
    }

    // Last step: send everything
    setBusy(true);
    try {
      const payload: Values = {};
      for (const [k, val] of Object.entries(values)) if (val) payload[k] = val;
      const attached: File[] = [];
      const roles: string[] = [];
      if (!later) {
        for (const u of UPLOADS) {
          const picked = files[u.key];
          if (picked) {
            attached.push(picked);
            roles.push(u.key);
          }
        }
      }
      await submitForm("membership", payload, attached, roles);
      sessionStorage.removeItem(DRAFT_KEY);
      setDone(true);
    } catch (err) {
      setError(
        err instanceof Error && err.message
          ? err.message
          : "We could not send your application right now. Your answers are kept on this page; please try again in a few minutes."
      );
    } finally {
      setBusy(false);
    }
  };

  const pickFile = (key: string, file?: File) => {
    if (file && file.size > MAX_BYTES) {
      setFileErrors((p) => ({ ...p, [key]: `"${file.name}" is larger than 5 MB. Choose a smaller file.` }));
      return;
    }
    setFileErrors((p) => ({ ...p, [key]: "" }));
    setFiles((p) => ({ ...p, [key]: file }));
  };

  /* ---------- Field helpers ---------- */

  const text = ({ k, label, type = "text", required, placeholder, hint, wide, autoComplete }: {
    k: string; label: string; type?: string; required?: boolean; placeholder?: string; hint?: string; wide?: boolean; autoComplete?: string;
  }) => (
    <Field id={slug(k)} label={label} required={required} hint={hint} wide={wide}>
      <input
        id={slug(k)}
        type={type}
        className="input"
        required={required}
        placeholder={placeholder}
        autoComplete={autoComplete}
        aria-describedby={hint ? `${slug(k)}-hint` : undefined}
        value={v(k)}
        onChange={(e) => set(k, e.target.value)}
      />
    </Field>
  );

  const phone = ({ k, label, required }: { k: string; label: string; required?: boolean }) => text({ k: k, label: label, type: "tel", required: required, placeholder: "+36 1 000 0000", hint: "Include the country code (+36 or +994)", autoComplete: "tel" });

  const choose = ({ k, label, options, required, wide }: { k: string; label: string; options: string[]; required?: boolean; wide?: boolean }) => (
    <Field id={slug(k)} label={label} required={required} wide={wide}>
      <Select id={slug(k)} value={v(k)} onChange={(val) => set(k, val)} options={options} required={required} />
    </Field>
  );

  const person = ({ who, required, withPhone = true }: { who: string; required?: boolean; withPhone?: boolean }) => (
    <>
      <Field id={slug(`${who} full name`)} label="Full name" required={required}>
        <div className="apply__name">
          <Select
            className="apply__title-select"
            label={`${who}: title`}
            placeholder="Title"
            value={v(`${who} – Title`)}
            onChange={(val) => set(`${who} – Title`, val)}
            options={TITLES}
          />
          <input
            id={slug(`${who} full name`)}
            className="input"
            required={required}
            autoComplete="name"
            value={v(`${who} – Full name`)}
            onChange={(e) => set(`${who} – Full name`, e.target.value)}
          />
        </div>
      </Field>
      {text({ k: `${who} – Position`, label: "Position", required: required, autoComplete: "organization-title" })}
      {withPhone && phone({ k: `${who} – Phone`, label: "Phone", required: required })}
      {text({ k: `${who} – Email`, label: "Email", type: "email", required: required, autoComplete: "email" })}
    </>
  );

  /* ---------- Steps ---------- */

  const stepBody = (): ReactNode => {
    switch (STEPS[step].title) {
      case "Company":
        return (
          <div className="apply__grid">
            {text({ k: "Company name", label: "Company name", required: true, autoComplete: "organization" })}
            {text({ k: "Company email", label: "Company email address", type: "email", required: true })}
            {text({ k: "Website", label: "Website", type: "url", placeholder: "https://" })}
            {phone({ k: "Company phone", label: "Phone", required: true })}
            {text({ k: "Address", label: "Address", required: true, autoComplete: "street-address", wide: true })}
            {choose({ k: "Country of incorporation", label: "Country of incorporation", options: COUNTRIES, required: true })}
            {choose({ k: "Industry", label: "Industry", options: INDUSTRIES, required: true })}
            {choose({ k: "Company size", label: "Company size", options: SIZES })}
            {text({ k: "Year founded", label: "Year founded", type: "number", placeholder: "e.g. 2015" })}
            {text({ k: "Tagline", label: "Tagline", placeholder: "One line about what you do", wide: true })}
            <Field id="brief" label="Brief description" required wide hint="Shown in the member directory if your application is approved.">
              <textarea
                id="brief"
                className="input input--area"
                rows={5}
                required
                aria-describedby="brief-hint"
                value={v("Brief description")}
                onChange={(e) => set("Brief description", e.target.value)}
              />
            </Field>
          </div>
        );

      case "Contact person":
        return <div className="apply__grid">{person({ who: "Contact person", required: true })}</div>;

      case "Representatives":
        return (
          <>
            <h3 className="apply__sub">Primary representative</h3>
            <div className="apply__grid">{person({ who: "Primary representative", required: true })}</div>
            <h3 className="apply__sub">Secondary representative <span className="field__optional">(optional)</span></h3>
            <div className="apply__grid">{person({ who: "Secondary representative" })}</div>
            <p className="apply__note">
              <Icon name="info" size={18} />
              <span>
                <b>What is a secondary representative?</b> They are invited to events, added to member mailings and listed in the
                directory alongside the primary representative.
              </span>
            </p>
          </>
        );

      case "Parent company":
        return (
          <>
            <fieldset className="apply__choice">
              <legend className="field__label">Does your organisation belong to a group or have a parent company? <span className="apply__req" aria-hidden="true">*</span></legend>
              <div className="apply__radios">
                {["No", "Yes"].map((o) => (
                  <label key={o} className="radio">
                    <input type="radio" name="has-parent" value={o} required checked={v("Has parent company") === o} onChange={() => set("Has parent company", o)} />
                    <span>{o}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            {v("Has parent company") === "Yes" && (
              <div className="apply__grid apply__reveal">
                {text({ k: "Parent company – Name", label: "Group or parent company name", required: true })}
                {choose({ k: "Parent company – Country", label: "Country", options: COUNTRIES, required: true })}
                {text({ k: "Parent company – Address", label: "Address", wide: true })}
                {phone({ k: "Parent company – Phone", label: "Phone" })}
                {text({ k: "Parent company – Website", label: "Website", type: "url", placeholder: "https://" })}
              </div>
            )}
          </>
        );

      case "Documents":
        return (
          <>
            <label className={`apply__later ${later ? "is-on" : ""}`}>
              <span className="check">
                <input type="checkbox" checked={later} onChange={(e) => { set("Upload documents later", e.target.checked ? "Yes" : ""); setFileErrors({}); }} />
                <span>
                  <b>I will upload the documents later</b>
                  <small>You can send them from the Member Portal or by replying to our confirmation email. The review starts once we have them.</small>
                </span>
              </span>
            </label>
            <div className={`apply__uploads ${later ? "is-muted" : ""}`}>
              {UPLOADS.map((u) => (
                <Upload
                  key={u.key}
                  label={u.key}
                  hint={u.hint}
                  accept={u.accept}
                  required={u.required && !later}
                  file={files[u.key]}
                  error={fileErrors[u.key]}
                  onPick={(f) => pickFile(u.key, f)}
                />
              ))}
            </div>
          </>
        );

      case "Final details":
        return (
          <>
            <h3 className="apply__sub apply__sub--first">Senior management</h3>
            <div className="apply__grid">{person({ who: "Senior manager", required: true, withPhone: false })}</div>

            <h3 className="apply__sub">Membership category <span className="apply__req" aria-hidden="true">*</span></h3>
            <p className="apply__hint">
              Choose the category that fits your organisation. <Link href={href("membership", "compare-categories")}>Compare categories</Link>
            </p>
            <div className="apply__tile-grid" role="radiogroup" aria-label="Membership category">
              {tiers.map((t) => {
                const on = v("Membership category") === t.name;
                return (
                  <label key={t.name} className={`apply__tile ${on ? "is-picked" : ""}`}>
                    <input type="radio" name="tier" value={t.name} checked={on} onChange={() => set("Membership category", t.name)} />
                    <span className="apply__tile-icon" aria-hidden="true"><Icon name={t.icon} size={20} /></span>
                    <span className="apply__tile-text"><b>{t.name}</b><small>{t.for}</small></span>
                    <span className="apply__tile-check" aria-hidden="true"><Icon name="check" size={14} /></span>
                  </label>
                );
              })}
            </div>

            <h3 className="apply__sub">Disputes</h3>
            <fieldset className="apply__choice">
              <legend className="field__label">
                Is your organisation involved in any dispute that could affect the reputation of AZCHAM?{" "}
                <span className="apply__req" aria-hidden="true">*</span>
              </legend>
              <div className="apply__radios">
                {["No", "Yes"].map((o) => (
                  <label key={o} className="radio">
                    <input type="radio" name="dispute" value={o} required checked={v("Involved in a dispute") === o} onChange={() => set("Involved in a dispute", o)} />
                    <span>{o}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            {v("Involved in a dispute") === "Yes" && (
              <div className="apply__reveal">
                <Field id="dispute-details" label="Please describe briefly" required wide>
                  <textarea id="dispute-details" className="input input--area" rows={3} required value={v("Dispute details")} onChange={(e) => set("Dispute details", e.target.value)} />
                </Field>
              </div>
            )}

            <h3 className="apply__sub">Declarations</h3>
            <div className="apply__declare">
              <label className="check">
                <input type="checkbox" required checked={v("Accepts code of conduct") === "Yes"} onChange={(e) => set("Accepts code of conduct", e.target.checked ? "Yes" : "")} />
                <span>I confirm that our organisation will follow the AZCHAM Charter and Code of Conduct. <span className="apply__req" aria-hidden="true">*</span></span>
              </label>
              <label className="check">
                <input type="checkbox" required checked={v("Accepts privacy policy") === "Yes"} onChange={(e) => set("Accepts privacy policy", e.target.checked ? "Yes" : "")} />
                <span>
                  I agree to AZCHAM processing these details under the{" "}
                  <a href="/documents/privacy-policy.pdf" target="_blank" rel="noopener">privacy policy</a>. <span className="apply__req" aria-hidden="true">*</span>
                </span>
              </label>
            </div>
          </>
        );
    }
  };

  const last = step === STEPS.length - 1;

  return (
    <div className="page apply">
      <PageMeta title="Apply for membership" description="Apply online to become a member of AZCHAM." />

      <header className="apply__hero">
        <div className="wrap">
          <Link href={href("membership")} className="apply__crumb">
            <Icon name="prev" size={16} />
            <span>Membership</span>
          </Link>
          <h1>Apply for membership</h1>
          <p>Six short steps. Fields marked * are required; your answers are kept on this page until you send them.</p>
        </div>
      </header>

      <nav ref={top} className="apply__progress" aria-label="Application progress">
        <ol className="wrap">
          {STEPS.map((st, i) => {
            const state = done || i < step ? "is-done" : i === step ? "is-current" : "";
            const canJump = !done && i !== step && i <= reached;
            return (
              <li key={st.title} className={state} aria-current={i === step && !done ? "step" : undefined}>
                <button type="button" className="apply__dot-btn" disabled={!canJump} onClick={() => goTo(i)}>
                  <span className="apply__num" aria-hidden="true">
                    {state === "is-done" ? <Icon name="check" size={14} /> : i + 1}
                  </span>
                  <span className="apply__step">{st.title}</span>
                  <span className="visually-hidden">{state === "is-done" ? " (completed)" : ""}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      <div className="wrap apply__body">
        {done ? (
          <section className="apply__card apply__done">
            <span className="apply__done-icon" aria-hidden="true"><Icon name="check" size={28} /></span>
            <h2 ref={heading} tabIndex={-1}>Application received</h2>
            <p>
              Thank you. We have received the application for <b>{v("Company name") || "your organisation"}</b>. Once our secretariat reviews and approves it, we will send a password setup link to{" "}
              <b>{v("Company email") || v("Contact person – Email") || "your registered email address"}</b> so you can activate your Member Portal account.
              {later && " Please send the remaining documents when ready; review starts once we receive them."}
            </p>
            <div className="btn-row">
              <Link href="/" className="btn btn--primary">Back to home</Link>
              <Link href={href("membership")} className="btn btn--secondary">About membership</Link>
            </div>
          </section>
        ) : (
          <form className="apply__card" onSubmit={onNext} noValidate={false}>
            <div className="apply__card-head">
              <p className="apply__count">Step {step + 1} of {STEPS.length}</p>
              <h2 ref={heading} tabIndex={-1}>{STEPS[step].heading}</h2>
              <p>{STEPS[step].text}</p>
            </div>

            <div className="apply__card-body" key={step}>{stepBody()}</div>

            <div aria-live="polite" className="apply__error">
              {error && <p className="status status--err"><span>{error}</span></p>}
            </div>

            <div className="apply__actions">
              {step > 0 ? (
                <button type="button" className="btn btn--secondary" onClick={() => goTo(step - 1)}>
                  <Icon name="prev" size={18} />
                  <span>Back</span>
                </button>
              ) : <span />}
              <button type="submit" className="btn btn--primary" disabled={busy}>
                {busy && <span className="spinner" aria-hidden="true" />}
                <span>{busy ? "Sending" : last ? "Submit application" : "Continue"}</span>
                {!busy && !last && <Icon name="arrow" size={18} />}
              </button>
            </div>
          </form>
        )}

        <p className="apply__help">
          Questions before applying? <Link href={href("contact")}>Contact us</Link>.
        </p>
      </div>
    </div>
  );
}

/* ---------- Building blocks ---------- */

function Field({ id, label, required, hint, wide, children }: { id: string; label: string; required?: boolean; hint?: string; wide?: boolean; children: ReactNode }) {
  return (
    <div className={`field ${wide ? "field--wide" : ""}`}>
      <label htmlFor={id} className="field__label">
        {label}
        {required && <span className="apply__req" aria-hidden="true"> *</span>}
      </label>
      {children}
      {hint && <span id={`${id}-hint`} className="field__hint apply__field-hint">{hint}</span>}
    </div>
  );
}

function Upload({ label, hint, accept, required, file, error, onPick }: {
  label: string; hint: string; accept: string; required?: boolean; file?: File; error?: string; onPick: (f?: File) => void;
}) {
  const id = `upload-${slug(label)}`;
  const [over, setOver] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setOver(false);
    onPick(e.dataTransfer.files?.[0]);
  };

  return (
    <div className="upload">
      <span className="field__label" id={`${id}-label`}>
        {label}
        {required ? <span className="apply__req" aria-hidden="true"> *</span> : <span className="field__optional"> (optional)</span>}
      </span>
      {file ? (
        <div className="upload__file">
          <span className="upload__icon" aria-hidden="true"><Icon name="clip" size={18} /></span>
          <span className="upload__name">
            <b>{file.name}</b>
            <small>{sizeText(file.size)}</small>
          </span>
          <button type="button" className="upload__remove" onClick={() => onPick(undefined)} aria-label={`Remove ${file.name}`}>
            <Icon name="trash" size={18} />
          </button>
        </div>
      ) : (
        <label
          htmlFor={id}
          className={`upload__zone ${over ? "is-over" : ""} ${error ? "is-error" : ""}`}
          onDragOver={(e) => { e.preventDefault(); setOver(true); }}
          onDragLeave={() => setOver(false)}
          onDrop={onDrop}
        >
          <span className="upload__icon" aria-hidden="true"><Icon name="upload" size={20} /></span>
          <span className="upload__text">
            <b>Choose a file</b> or drag it here
            <small>{hint}</small>
          </span>
          <input
            ref={input}
            id={id}
            type="file"
            className="upload__input"
            accept={accept}
            aria-labelledby={`${id}-label`}
            aria-describedby={error ? `${id}-error` : undefined}
            onChange={(e) => { onPick(e.target.files?.[0]); if (input.current) input.current.value = ""; }}
          />
        </label>
      )}
      {error && <span id={`${id}-error`} className="upload__error">{error}</span>}
    </div>
  );
}
