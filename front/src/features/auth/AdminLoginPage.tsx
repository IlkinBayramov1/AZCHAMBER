"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "../../app/providers";
import "../../styles/dashboard.css";

export default function AdminLoginPage() {
  const { user, adminLogin } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (user && (user.role === "ADMIN" || user.role === "COUNTRY_ADMIN")) {
      router.replace("/admin");
    }
  }, [user, router]);

  if (user && (user.role === "ADMIN" || user.role === "COUNTRY_ADMIN")) {
    return null;
  }

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await adminLogin(email, password);
      router.replace("/admin");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign in failed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-shell">
      <div className="auth-card">
        <p className="eyebrow">AZCHAM · Administration</p>
        <h1>Admin Sign In</h1>
        <p className="auth-card__sub">Restricted access for authorised AZCHAM administrators.</p>
        <form onSubmit={onSubmit} className="dash-form">
          <label className="field">
            <span>Admin Email</span>
            <input type="email" required autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} />
          </label>
          <label className="field">
            <span>Password</span>
            <input type="password" required autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} />
          </label>
          {error && <p className="dash-error" role="alert">{error}</p>}
          <button type="submit" className="btn btn--primary btn--block" disabled={busy}>
            {busy ? "Signing in…" : "Sign in to Admin Panel"}
          </button>
        </form>
        <p className="auth-card__foot"><Link href="/">← Back to public website</Link></p>
      </div>
    </div>
  );
}
