import { CarFront, LayoutDashboard, LogOut } from "lucide-react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";

import useAuth from "../hooks/useAuth";

export default function AppLayout() {
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login", { replace: true });
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark">
            <CarFront size={22} />
          </span>
          <div>
            <strong>FleetOps</strong>
            <span>Vehicle demo</span>
          </div>
        </div>

        <nav className="nav-list" aria-label="Primary navigation">
          <NavLink to="/dashboard" className="nav-link">
            <LayoutDashboard size={18} />
            <span>Dashboard</span>
          </NavLink>
          <NavLink to="/vehicles" className="nav-link">
            <CarFront size={18} />
            <span>Vehicles</span>
          </NavLink>
        </nav>

        <div className="sidebar-footer">
          <div className="user-chip">
            <span>{user?.full_name?.charAt(0)?.toUpperCase() || "U"}</span>
            <div>
              <strong>{user?.full_name}</strong>
              <small>{user?.email}</small>
            </div>
          </div>
          <button className="icon-text-button secondary" onClick={handleLogout} type="button">
            <LogOut size={17} />
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
