import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import AbiMascot from "../components/AbiMascot";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  function enter(role) {
    login(role);
    navigate(role === "admin" ? "/admin" : "/app");
  }

  return (
    <div className="mx-auto max-w-sm space-y-4 rounded-3xl border border-yellow-300/80 bg-white p-6 text-center shadow-md">
      <AbiMascot className="mx-auto h-28 w-28" />
      <div>
        <h1 className="text-2xl font-extrabold text-stone-900">Masuk ke ABI Catering</h1>
        {/* TODO: ganti dengan form email + password ke backend */}
        <p className="mt-1 text-sm text-stone-600">Mode demo, pilih peran untuk melanjutkan:</p>
      </div>
      <div className="space-y-2.5 pt-1">
        <button
          onClick={() => enter("customer")}
          className="w-full rounded-full bg-abi-green py-2.5 font-bold text-white shadow-sm transition hover:bg-green-800"
        >
          Masuk sebagai Pelanggan
        </button>
        <button
          onClick={() => enter("admin")}
          className="w-full rounded-full bg-abi-red py-2.5 font-bold text-white shadow-sm transition hover:bg-abi-red-dark"
        >
          Masuk sebagai Pemilik
        </button>
      </div>
    </div>
  );
}
