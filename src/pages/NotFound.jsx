import { Link } from "react-router-dom";
import ErrorPage from "../components/ErrorPage";

export default function NotFound() {
  return (
    <ErrorPage
      code="404"
      title="Halaman tidak ditemukan"
      message="Alamat yang kamu buka tidak ada atau sudah dipindahkan."
    >
      <Link
        to="/"
        className="rounded-full bg-abi-red px-4 py-2 text-sm font-bold text-white hover:bg-red-700"
      >
        Kembali ke Beranda
      </Link>
    </ErrorPage>
  );
}