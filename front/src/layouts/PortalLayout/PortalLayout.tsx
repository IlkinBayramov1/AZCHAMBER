import { useState } from "react";
import { Building2, LayoutGrid, Settings, Users } from "lucide-react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../../app/providers";
import "../../styles/dashboard.css";

export default function PortalLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const onLogout = async () => {
    await logout();
    navigate("/member-portal", { replace: true });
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

      <aside className={`dash-side ${mobileOpen ? "is-open" : ""}`}>
        <div className="dash-side__top">
          <Link to="/" className="dash-brand" onClick={closeNav}>
            <span className="dash-brand__crest" aria-hidden="true">AZ</span>
            <div>
              <strong>AZCHAM</strong>
              <span>Member Portal</span>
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

        <div className="dash-nav-label">Member Services</div>
        <nav className="dash-nav" aria-label="Member Portal">
          <NavLink to="/portal" end onClick={closeNav} className={({ isActive }) => (isActive ? "is-active" : "")}>
            <LayoutGrid size={18} strokeWidth={1.75} aria-hidden="true" />
            <span>Dashboard</span>
          </NavLink>
          <NavLink to="/portal/company" onClick={closeNav} className={({ isActive }) => (isActive ? "is-active" : "")}>
            <Building2 size={18} strokeWidth={1.75} aria-hidden="true" />
            <span>Company Profile</span>
          </NavLink>
          <NavLink to="/portal/directory" onClick={closeNav} className={({ isActive }) => (isActive ? "is-active" : "")}>
            <Users size={18} strokeWidth={1.75} aria-hidden="true" />
            <span>Member Directory</span>
          </NavLink>
          <NavLink to="/portal/settings" onClick={closeNav} className={({ isActive }) => (isActive ? "is-active" : "")}>
            <Settings size={18} strokeWidth={1.75} aria-hidden="true" />
            <span>Account Settings</span>
          </NavLink>
        </nav>

        <div className="dash-side__foot">
          <div className="dash-account">
            <span className="dash-account__badge">Verified Member</span>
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
          <div className="dash-topbar__title">AZCHAM member workspace</div>
          <div className="dash-topbar__meta">{user?.email}</div>
        </header>

        <main className="dash-main">
          <Outlet />
        </main>
      </div>
    </div>
  );
}