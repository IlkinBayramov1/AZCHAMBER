"use client";

import { useEffect, useId, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { completePasswordSetup, verifyPasswordSetupToken } from "../../api/auth.api";
import { href } from "../../app/routes";
import { IMG } from "../../data/images";
import Icon from "../../components/ui/Icon";
import PageMeta from "../../components/ui/PageMeta";
import "../../views/MemberPortal/MemberPortal.css";

export default function SetPasswordPage() {
  const params = useSearchParams();
  const token = params?.get("token")?.trim() ?? "";
  const uid = useId();

  const [checking, setChecking] = useState(true);
  const [accountInfo, setAccountInfo] = useState<{ email: string; companyName: string } | null>(null);
  const [tokenError, setTokenError] = useState("");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [completed, setCompleted] = useState<{ email: string; loginPath: string } | null>(null);

  useEffect(() => {
    if (!token) {
      setTokenError("Activation link is missing or incomplete.");
      setChecking(false);
      return;
    }

    let active = true;
    setChecking(true);
    setTokenError("");
    verifyPasswordSetupToken(token)
      .then((res) => {
        if (active) setAccountInfo({ email: res.email, companyName: res.companyName });
      })
      .catch((err) => {
        if (active) setTokenError(err instanceof Error ? err.message : "This password setup link is invalid or has expired.");
      })
      .finally(() => {
        if (active) setChecking(false);
      });

    return () => {
      active = false;
    };
  }, [token]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError("");
    if (password.length < 8) {
      setSubmitError("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setSubmitError("Passwords do not match.");
      return;
    }

    setBusy(true);
    try {
      const res = await completePasswordSetup(token, password);
      setCompleted({ email: res.email, loginPath: res.loginPath });
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Could not create password.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth" style={{ ["--auth-bg" as string]: `url(${IMG.hero2.src})` }}>
      <PageMeta title="Create Password" description="Set your password to activate your AZCHAM Member Portal account." />

      <main className="auth__card" id="main">
        <Link href="/" className="auth__brand">
          <img
            className="auth__logo"
            src="/brand/azcham-logo.png"
            alt="AZCHAM, The Azerbaijan Chamber of Commerce in Hungary, home"
            width="960"
            height="329"
          />
        </Link>

        {checking ? (
          <>
            <h1>Verifying invitation</h1>
            <p style={{ color: "var(--slate)", textAlign: "center" }}>Checking your password setup link…</p>
          </>
        ) : tokenError ? (
          <>
            <h1>Link invalid or expired</h1>
            <p className="status status--err"><span>{tokenError}</span></p>
            <p className="auth__alt" style={{ marginTop: "1.25rem" }}>
              Need a new link? <Link href={href("contact")}>Contact AZCHAM secretariat</Link> or{" "}
              <Link href={href("portal")}>Member login</Link>.
            </p>
          </>
        ) : completed ? (
          <>
            <h1>Password created</h1>
            <p style={{ color: "var(--slate)", lineHeight: 1.6, marginBottom: "1.25rem" }}>
              Your Member Portal account for <strong>{accountInfo?.companyName}</strong> ({completed.email}) is now active. A login link has also been sent to your email.
            </p>
            <Link href={completed.loginPath} className="btn btn--primary btn--block auth__submit">
              Go to Member Portal Login
            </Link>
          </>
        ) : (
          <>
            <h1>Create your password</h1>
            <p style={{ color: "var(--slate)", marginBottom: "1rem", fontSize: "0.95rem" }}>
              Activating Member Portal for <strong>{accountInfo?.companyName}</strong> ({accountInfo?.email}).
            </p>

            <form className="auth__form" onSubmit={onSubmit}>
              <div className="field">
                <label htmlFor={`${uid}-pw`} className="field__label">New password (min 8 characters)</label>
                <span className="auth__password">
                  <input
                    id={`${uid}-pw`}
                    type={show ? "text" : "password"}
                    className="input"
                    required
                    minLength={8}
                    autoComplete="new-password"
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

              <div className="field">
                <label htmlFor={`${uid}-pw2`} className="field__label">Confirm password</label>
                <input
                  id={`${uid}-pw2`}
                  type={show ? "text" : "password"}
                  className="input"
                  required
                  minLength={8}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </div>

              <div aria-live="polite">
                {submitError && <p className="status status--err"><span>{submitError}</span></p>}
              </div>

              <button type="submit" className="btn btn--primary btn--block auth__submit" disabled={busy}>
                {busy && <span className="spinner" aria-hidden="true" />}
                {busy ? "Activating account…" : "Create password"}
              </button>
            </form>
          </>
        )}
      </main>

      <Link href="/" className="auth__back">
        <Icon name="prev" size={16} />
        <span>Back to website</span>
      </Link>
    </div>
  );
}
