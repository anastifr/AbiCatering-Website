import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import AbiMascot from "../components/AbiMascot";

const field =
  "mt-1 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm focus:border-abi-green focus:outline-none";

export default function Login() {
  const { user, loading, login, register } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState("login"); // "login" | "register"
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [busy, setBusy] = useState(false);

  const isRegister = mode === "register";
  const goHome = (role) => navigate(role === "admin" ? "/admin" : "/app");

  // Sudah login -> langsung ke dashboard
  if (!loading && user) return <Navigate to={user.role === "admin" ? "/admin" : "/app"} replace />;

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setInfo("");
    setBusy(true);
    try {
      if (isRegister) {
        const res = await register({
          name: name.trim(),
          phone: phone.trim(),
          email: email.trim(),
          password,
        });
        if (res.needsConfirmation) {
          setInfo("Akun dibuat! Cek emailmu untuk konfirmasi, lalu masuk.");
          setMode("login");
          setPassword("");
        } else if (res.user) {
          goHome(res.user.role);
        }
      } else {
        const u = await login(email.trim(), password);
        goHome(u.role);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto max-w-sm space-y-4 rounded-3xl border border-yellow-300/80 bg-white p-6 shadow-md"
    >
      <div className="text-center">
        <AbiMascot className="mx-auto h-28 w-28" />
        <h1 className="mt-2 text-2xl font-extrabold text-stone-900">
          {isRegister ? "Daftar Akun ABI Catering" : "Masuk ke ABI Catering"}
        </h1>
      </div>

      {isRegister && (
        <>
          <label className="block">
            <span className="text-sm font-semibold">Nama lengkap</span>
            <input required value={name} onChange={(e) => setName(e.target.value)} className={field} />
          </label>
          <label className="block">
            <span className="text-sm font-semibold">No. WhatsApp (opsional)</span>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="08xxxxxxxxxx"
              className={field}
            />
          </label>
        </>
      )}

      <label className="block">
        <span className="text-sm font-semibold">Email</span>
        <input
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={field}
        />
      </label>

      <label className="block">
        <span className="text-sm font-semibold">Password</span>
        <input
          type="password"
          required
          minLength={isRegister ? 8 : undefined}
          autoComplete={isRegister ? "new-password" : "current-password"}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className={field}
        />
        {isRegister && <span className="text-xs text-stone-500">Minimal 8 karakter</span>}
      </label>

      {info && <p className="rounded-lg bg-green-100 px-3 py-2 text-sm text-green-800">{info}</p>}
      {error && <p className="rounded-lg bg-red-100 px-3 py-2 text-sm text-red-800">{error}</p>}

      <button
        disabled={busy}
        className="w-full rounded-full bg-abi-red py-2.5 font-bold text-white shadow-sm transition hover:bg-abi-red-dark disabled:opacity-50"
      >
        {busy ? "Memproses..." : isRegister ? "Daftar" : "Masuk"}
      </button>

      <button
        type="button"
        onClick={() => {
          setMode(isRegister ? "login" : "register");
          setError("");
          setInfo("");
        }}
        className="w-full text-sm font-semibold text-abi-green underline"
      >
        {isRegister ? "Sudah punya akun? Masuk" : "Belum punya akun? Daftar"}
      </button>
    </form>
  );
}
