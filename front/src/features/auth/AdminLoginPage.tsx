import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../../app/providers";
import "../../styles/dashboard.css";

export default function AdminLoginPage() {
  const { user, adminLogin } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  if (user && (user.role === "ADMIN" || user.role === "COUNTRY_ADMIN")) {
    return <Navigate to="/admin" replace />;
  }

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await adminLogin(email, password);
      navigate("/admin", { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign in failed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-shell">
      <div className="auth-card">
        <p className="eyebrow">AZ Chamber · Administration</p>
        <h1>Admin Sign In</h1>
        <p className="auth-card__sub">Restricted access for authorised AZ Chamber administrators.</p>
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
        <p className="auth-card__foot"><Link to="/">← Back to public website</Link></p>
      </div>
    </div>
  );
}
