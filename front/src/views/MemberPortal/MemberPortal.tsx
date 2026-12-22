"use client";

import { useEffect, useId, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "../../app/providers";
import { href } from "../../app/routes";
import { IMG } from "../../data/images";
import Icon from "../../components/ui/Icon";
import PageMeta from "../../components/ui/PageMeta";
import "./MemberPortal.css";

/** Member login (/member-portal): a centred form on a faint photo, without the site header and footer.
    Signed-in users go straight to their portal. */
export default function MemberPortal() {
  const { user, login } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const uid = useId();
  const [email, setEmail] = useState(() => searchParams?.get("email") ?? "");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (user) router.replace(user.role === "MEMBER" ? "/portal" : "/admin");
  }, [user, router]);

  if (user) return null;

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const u = await login(email.trim(), password);
      router.replace(u.role === "ADMIN" || u.role === "COUNTRY_ADMIN" ? "/admin" : "/portal");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "";
      // Server or connection problems get a plain message instead of a status code
      setError(
        !msg || /request failed|fetch|network|5\d\d/i.test(msg)
          ? "Sign-in is not available right now. Please try again later."
          : msg
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth" style={{ ["--auth-bg" as string]: `url(${IMG.hero2.src})` }}>
      <PageMeta title="Member login" description="Sign in to the AZCHAM Member Portal." />

      <main className="auth__card" id="main">
        <Link href="/" className="auth__brand">
          <img className="auth__logo" src="/brand/azcham-logo.png" alt="AZCHAM, The Azerbaijan Chamber of Commerce in Hungary, home" width="960" height="329" />
        </Link>

        <h1>Member login</h1>

        <form className="auth__form" onSubmit={onSubmit}>
          <div className="field">
            <label htmlFor={`${uid}-email`} className="field__label">Email</label>
            <input
              id={`${uid}-email`}
              type="email"
              className="input"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="field">
            <div className="auth__label-row">
              <label htmlFor={`${uid}-password`} className="field__label">Password</label>
              <Link href={`${href("contact")}?inquiry-type=Membership#contact-form`} className="auth__forgot">
                Forgot password?
              </Link>
            </div>
            <span className="auth__password">
              <input
                id={`${uid}-password`}
                type={show ? "text" : "password"}
                className="input"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                className="auth__toggle"
                aria-label={show ? "Hide password" : "Show password"}
                aria-pressed={show}
                onClick={() => setShow((v) => !v)}
              >
                <Icon name={show ? "eyeOff" : "eye"} size={18} />
              </button>
            </span>
          </div>

          <div aria-live="polite">
            {error && <p className="status status--err"><span>{error}</span></p>}
          </div>

          <button type="submit" className="btn btn--primary btn--block auth__submit" disabled={busy}>
            {busy && <span className="spinner" aria-hidden="true" />}
            {busy ? "Signing in" : "Sign in"}
          </button>
        </form>

        <p className="auth__alt">
          Not a member? <Link href={href("apply")}>Apply for membership</Link>
        </p>
      </main>

      <Link href="/" className="auth__back">
        <Icon name="prev" size={16} />
        <span>Back to website</span>
      </Link>
    </div>
  );
}
