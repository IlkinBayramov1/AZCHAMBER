import { useState } from "react";
import { Building2, CalendarDays, ChartLine, FileText, Mail } from "lucide-react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../../app/providers";
import "../../styles/dashboard.css";

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const onLogout = async () => {
    await logout();
    navigate("/admin/login", { replace: true });
  };

  const closeNav = () => setMobileOpen(false);

  return (
    <div className="dash-shell">
      {mobileOpen && (
        <div
          className="dash-backdrop"
          onClick={closeNav}
          aria-hidden="true"
        />
      )}

      <aside className={`dash-side dash-side--admin ${mobileOpen ? "is-open" : ""}`}>
        <div className="dash-side__top">
          <Link to="/admin" className="dash-brand" onClick={closeNav}>
            <span className="dash-brand__crest dash-brand__crest--admin" aria-hidden="true">AZ</span>
            <div>
              <strong>AZCHAM</strong>
              <span>Secretariat Console</span>
            </div>
          </Link>
          <button
            type="button"
            className="dash-close"
            onClick={closeNav}
            aria-label="Close navigation"
          >
            ✕
          </button>
        </div>

        <div className="dash-nav-label">Administration</div>
        <nav className="dash-nav" aria-label="Admin Console">
          <NavLink to="/admin" end onClick={closeNav} className={({ isActive }) => (isActive ? "is-active" : "")}>
            <ChartLine size={18} strokeWidth={1.75} aria-hidden="true" />
            <span>Overview</span>
          </NavLink>
          <NavLink to="/admin/submissions" onClick={closeNav} className={({ isActive }) => (isActive ? "is-active" : "")}>
            <FileText size={18} strokeWidth={1.75} aria-hidden="true" />
            <span>Submissions</span>
          </NavLink>
          <NavLink to="/admin/members" onClick={closeNav} className={({ isActive }) => (isActive ? "is-active" : "")}>
            <Building2 size={18} strokeWidth={1.75} aria-hidden="true" />
            <span>Companies</span>
          </NavLink>
          <NavLink to="/admin/events" onClick={closeNav} className={({ isActive }) => (isActive ? "is-active" : "")}>
            <CalendarDays size={18} strokeWidth={1.75} aria-hidden="true" />
            <span>Events</span>
          </NavLink>
          <NavLink to="/admin/newsletter" onClick={closeNav} className={({ isActive }) => (isActive ? "is-active" : "")}>
            <Mail size={18} strokeWidth={1.75} aria-hidden="true" />
            <span>Newsletter</span>
          </NavLink>
        </nav>

        <div className="dash-side__foot">
          <div className="dash-account">
            <span className="dash-account__badge dash-account__badge--admin">{user?.role ?? "ADMIN"}</span>
            <span className="dash-user" title={user?.email}>{user?.email}</span>
          </div>
          <Link to="/" className="dash-back-link">
            ← Return to Public Portal
          </Link>
          <button type="button" className="btn btn--outline-light btn--sm btn--block" onClick={onLogout}>
            Sign out
          </button>
        </div>
      </aside>

      <div className="dash-content">
        <header className="dash-topbar">
          <button
            type="button"
            className="dash-burger"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation"
          >
            ☰ Menu
          </button>
          <div className="dash-topbar__title">Secretariat Administration & Governance Console</div>
          <div className="dash-topbar__meta">{user?.role}</div>
        </header>

        <main className="dash-main">
          <Outlet />
        </main>
      </div>
    </div>
  );
}