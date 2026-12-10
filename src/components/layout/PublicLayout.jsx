import { Link, NavLink, Outlet } from "react-router-dom";
import AbiAssistant from "../AbiAssistant";
import AbiMascot from "../AbiMascot";
import { useAuth } from "../../context/AuthContext";

const links = [
  { to: "/", label: "Beranda", end: true },
  { to: "/paket", label: "Paket" },
  { to: "/pesan", label: "Pesan" },
];

export default function PublicLayout() {
  const { user, logout } = useAuth();
  const dashHref = user?.role === "admin" ? "/admin" : "/app";

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-30 bg-gradient-to-r from-abi-red to-abi-red-dark text-white shadow-md">
        <nav className="mx-auto flex max-w-5xl items-center gap-4 px-4 py-3">
          <Link to="/" className="mr-auto flex items-center gap-2.5 text-xl font-extrabold tracking-tight">
            <AbiMascot className="h-9 w-9 shrink-0 drop-shadow-sm" />
            <span>ABI Catering</span>
          </Link>
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.end}
              className={({ isActive }) =>
                "rounded-full px-3 py-1 text-sm font-semibold transition " +
                (isActive
                  ? "bg-white/20 text-white"
                  : "text-red-50 hover:bg-white/10 hover:text-white")
              }
            >
              {l.label}
            </NavLink>
          ))}
          {user ? (
            <>
              <Link
                to={dashHref}
                className="rounded-full bg-abi-yellow px-3.5 py-1 text-sm font-bold text-abi-red shadow-sm transition hover:bg-yellow-300"
              >
                Dashboard
              </Link>
              <button onClick={logout} className="text-sm font-medium text-red-100 hover:text-white hover:underline">
                Keluar
              </button>
            </>
          ) : (
            <Link
              to="/masuk"
              className="rounded-full bg-abi-yellow px-3.5 py-1 text-sm font-bold text-abi-red shadow-sm transition hover:bg-yellow-300"
            >
              Masuk
            </Link>
          )}
        </nav>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">
        <Outlet />
      </main>

      <footer className="border-t border-stone-200 bg-stone-900 px-4 py-6 text-center text-sm text-stone-300">
        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
          <span className="font-bold text-abi-yellow">ABI Catering</span>
          <span>Halal, Sehat dan Murah</span>
          <a
            href="https://wa.me/6285830178387"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-white underline hover:text-abi-yellow"
          >
            WhatsApp: 0858 3017 8387
          </a>
        </div>
      </footer>

      <AbiAssistant />
    </div>
  );
}
