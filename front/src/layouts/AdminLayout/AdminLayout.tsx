import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../../app/providers";
import "../../styles/dashboard.css";

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const onLogout = async () => {
    await logout();
    navigate("/admin/login", { replace: true });
  };

  return (
    <div className="dash-shell">
      <aside className="dash-side dash-side--admin">
        <Link to="/admin" className="dash-brand">
          <strong>AZ Chamber</strong>
          <span>Admin Console</span>
        </Link>
        <nav className="dash-nav" aria-label="Admin Console">
          <NavLink to="/admin" end className={({ isActive }) => (isActive ? "is-active" : "")}>Overview</NavLink>
          <NavLink to="/admin/submissions" className={({ isActive }) => (isActive ? "is-active" : "")}>Submissions</NavLink>
          <NavLink to="/admin/members" className={({ isActive }) => (isActive ? "is-active" : "")}>Companies</NavLink>
          <NavLink to="/admin/events" className={({ isActive }) => (isActive ? "is-active" : "")}>Events</NavLink>
          <NavLink to="/admin/newsletter" className={({ isActive }) => (isActive ? "is-active" : "")}>Newsletter</NavLink>
        </nav>
        <div className="dash-side__foot">
          <span className="dash-user">{user?.email} ({user?.role})</span>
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
