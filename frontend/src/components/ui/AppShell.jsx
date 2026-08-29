import { NavLink } from "react-router-dom";
import { useAuth } from "../../context/useAuth";

export default function AppShell({ children, active = "dashboard" }) {
  const { logout, user } = useAuth();

  const navItems = [
    { label: "Dashboard", to: "/dashboard" },
    { label: "Webhooks", to: "/webhooks" },
    { label: "Events", to: "/events" },
    { label: "Failed Deliveries", to: "/failed-deliveries" },
    { label: "Settings", to: "/settings" },
  ];

  const profileName = user?.email ? user.email.split("@")[0] : "Developer";
  const profileEmail = user?.email || "team@safetynet.dev";

  return (
    <div className="app-shell">
      <div className="app-shell__layout">
        <aside className="app-shell__sidebar">
          <div className="safetynet-brand">
            <div className="safetynet-brand__mark">S</div>
            <div className="safetynet-brand__text">
              <span className="safetynet-brand__title">SafetyNet</span>
              <span className="safetynet-brand__subtitle">webhooks</span>
            </div>
          </div>

          <nav className="sidebar-nav" aria-label="Primary navigation">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/dashboard"}
                className={({ isActive }) =>
                  `sidebar-nav__item ${isActive || active === item.label.toLowerCase() ? "active" : ""}`
                }
              >
                <span className="sidebar-nav__dot" />
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>

          <div className="sidebar-footer">
            <div className="sidebar-user">
              <div className="sidebar-user__meta">
                <span className="sidebar-user__name">{profileName}</span>
                <span className="sidebar-user__email">{profileEmail}</span>
              </div>
              <button
                type="button"
                onClick={logout}
                className="rounded-full border border-[#d2d2d7] bg-white px-2.5 py-1.5 text-xs font-medium text-[#1d1d1f] transition hover:bg-[#f5f5f7]"
              >
                Logout
              </button>
            </div>
          </div>
        </aside>

        <div className="app-shell__content">
          <header className="app-shell__header">
            <div />
          </header>
          <div>{children}</div>
        </div>
      </div>
    </div>
  );
}
