import { Link } from "react-router-dom";
import ErrorPage from "../components/ErrorPage";
import { useAuth } from "../context/AuthContext";

export default function Forbidden() {
  const { user } = useAuth();
  const dashHref = user?.role === "admin" ? "/admin" : "/app";

  return (
    <ErrorPage
      code="403"
      title="Akses ditolak"
      message="Akunmu tidak punya izin untuk membuka halaman ini."
    >
      <Link
        to={dashHref}
        className="rounded-full bg-abi-red px-4 py-2 text-sm font-bold text-white hover:bg-red-700"
      >
        Ke Dashboard Saya
      </Link>
      <Link
        to="/"
        className="rounded-full border border-stone-300 bg-white px-4 py-2 text-sm font-bold text-stone-700 hover:bg-stone-100"
      >
        Beranda
      </Link>
    </ErrorPage>
  );
}