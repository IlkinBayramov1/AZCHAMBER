import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../../app/providers";
import "../../styles/dashboard.css";

export default function PortalLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const onLogout = async () => {
    await logout();
    navigate("/member-portal", { replace: true });
  };

  return (
    <div className="dash-shell">
      <aside className="dash-side">
        <Link to="/" className="dash-brand">
          <strong>AZ Chamber</strong>
          <span>Member Portal</span>
        </Link>
        <nav className="dash-nav" aria-label="Member Portal">
          <NavLink to="/portal" end className={({ isActive }) => (isActive ? "is-active" : "")}>Dashboard</NavLink>
          <NavLink to="/portal/company" className={({ isActive }) => (isActive ? "is-active" : "")}>Company Profile</NavLink>
          <NavLink to="/portal/directory" className={({ isActive }) => (isActive ? "is-active" : "")}>Member Directory</NavLink>
          <NavLink to="/portal/settings" className={({ isActive }) => (isActive ? "is-active" : "")}>Account Settings</NavLink>
        </nav>
        <div className="dash-side__foot">
          <span className="dash-user">{user?.email}</span>
          <Link to="/" style={{ color: "#c3ccd5" }}>← Public Website</Link>
          <button type="button" className="btn btn--secondary btn--sm" onClick={onLogout}>Sign out</button>
        </div>
      </aside>
      <main className="dash-main">
        <Outlet />
      </main>
    </div>
  );
}
