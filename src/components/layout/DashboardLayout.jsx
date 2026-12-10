import { NavLink, Outlet, Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import AbiAssistant from "../AbiAssistant";
import AbiMascot from "../AbiMascot";
import NotificationBell from "../NotificationBell";

export default function DashboardLayout({ title, links }) {
  const { user, logout } = useAuth();
  const isCustomer = user?.role === "customer";

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <aside className="bg-abi-red p-4 text-white md:w-60">
        <Link to="/" className="flex items-center gap-2.5 text-xl font-extrabold">
          <AbiMascot className="h-9 w-9 shrink-0" />
          <span>ABI Catering</span>
        </Link>
        <p className="mt-1 text-sm text-red-100">{title}</p>
        <nav className="mt-6 flex flex-wrap gap-2 md:flex-col">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.end}
              className={({ isActive }) =>
                "rounded-lg px-3 py-2 text-sm font-semibold " +
                (isActive ? "bg-white text-abi-red" : "hover:bg-white/15")
              }
            >
              {l.label}
            </NavLink>
          ))}
        </nav>
        <div className="mt-6 border-t border-white/30 pt-4 text-sm">
          <p>{user?.name}</p>
          <button onClick={logout} className="mt-1 underline">Keluar</button>
        </div>
      </aside>

      <main className="flex-1 p-6">
        <div className="mb-4 flex justify-end">
          <NotificationBell />
        </div>
        <Outlet />
      </main>

      {isCustomer && <AbiAssistant />}
    </div>
  );
}
