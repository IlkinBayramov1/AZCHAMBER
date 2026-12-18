"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { register as apiRegister } from "../../api/auth.api";
import { useAuth } from "../../app/providers";
import "../../styles/dashboard.css";

export default function RegisterPage() {
  const { user, refreshUser } = useAuth();
  const router = useRouter();
  const [companyName, setCompanyName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (user) {
      router.replace(user.role === "MEMBER" ? "/portal" : "/admin");
    }
  }, [user, router]);

  if (user) return null;

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await apiRegister(email, password, companyName || undefined);
      await refreshUser();
      router.replace("/portal");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-shell">
      <div className="auth-card">
        <p className="eyebrow">AZCHAM · Membership</p>
        <h1>Create Member Account</h1>
        <p className="auth-card__sub">Register your company account to access the Member Portal.</p>
        <form onSubmit={onSubmit} className="dash-form">
          <label className="field">
            <span>Company Name</span>
            <input type="text" required value={companyName} onChange={e => setCompanyName(e.target.value)} />
          </label>
          <label className="field">
            <span>Email</span>
            <input type="email" required autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} />
          </label>
          <label className="field">
            <span>Password (min 8 chars)</span>
            <input type="password" required minLength={8} autoComplete="new-password" value={password} onChange={e => setPassword(e.target.value)} />
          </label>
          {error && <p className="dash-error" role="alert">{error}</p>}
          <button type="submit" className="btn btn--primary btn--block" disabled={busy}>
            {busy ? "Creating account…" : "Create Account"}
          </button>
        </form>
        <p className="auth-card__foot">
          Already have an account? <Link href="/member-portal">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
