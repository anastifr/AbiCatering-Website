import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { supabase } from "../lib/supabase";

const AuthContext = createContext(null);

async function fetchProfile(userId) {
  const { data, error } = await supabase
    .from("profiles")
    .select("id, name, phone, role")
    .eq("id", userId)
    .maybeSingle();
  if (error) throw error;
  return data;
}

function translateAuthError(error) {
  const msg = (error?.message || "").toLowerCase();
  if (msg.includes("invalid login credentials")) return "Email atau password salah";
  if (msg.includes("already registered")) return "Email sudah terdaftar, silakan masuk";
  if (msg.includes("email not confirmed")) return "Email belum dikonfirmasi. Cek kotak masuk emailmu";
  if (msg.includes("at least")) return "Password terlalu pendek (minimal 8 karakter)";
  if (msg.includes("rate limit") || msg.includes("too many")) return "Terlalu banyak percobaan, coba lagi beberapa menit lagi";
  if (msg.includes("failed to fetch") || msg.includes("network")) return "Tidak bisa terhubung ke server";
  return error?.message || "Terjadi kesalahan";
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(undefined); // undefined = belum tahu, null = belum login
  const [profileRes, setProfileRes] = useState(null); // { userId, data }

  // 1. Pantau sesi Supabase (pulihkan sesi saat refresh, login, logout, token diperbarui)
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, next) => setSession(next));
    return () => subscription.unsubscribe();
  }, []);

  // 2. Muat profil (nama + peran) saat ada akun yang login.
  //    Dipisah dari listener di atas karena memanggil Supabase di dalam callback auth bisa menggantung.
  const userId = session?.user?.id ?? null;
  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    fetchProfile(userId)
      .then((data) => !cancelled && setProfileRes({ userId, data }))
      .catch(() => !cancelled && setProfileRes({ userId, data: null }));
    return () => {
      cancelled = true;
    };
  }, [userId]);

  const profile = profileRes && profileRes.userId === userId ? profileRes.data : null;
  const loading = session === undefined || (userId !== null && profileRes?.userId !== userId);
  const email = session?.user?.email ?? null;

  const user = useMemo(
    () =>
      userId && profile
        ? { id: userId, email, name: profile.name, phone: profile.phone, role: profile.role }
        : null,
    [userId, email, profile]
  );

  async function login(emailInput, password) {
    const { data, error } = await supabase.auth.signInWithPassword({ email: emailInput, password });
    if (error) throw new Error(translateAuthError(error));
    const p = await fetchProfile(data.user.id);
    if (!p) {
      await supabase.auth.signOut();
      throw new Error("Profil akun tidak ditemukan. Hubungi pemilik.");
    }
    return { id: p.id, email: data.user.email, name: p.name, phone: p.phone, role: p.role };
  }

  // Mengembalikan { user } jika langsung login, atau { needsConfirmation: true } jika
  // proyek Supabase mewajibkan konfirmasi email.
  async function register({ name, phone, email: emailInput, password }) {
    const { data, error } = await supabase.auth.signUp({
      email: emailInput,
      password,
      options: { data: { name, phone: phone || null } },
    });
    if (error) throw new Error(translateAuthError(error));
    // Email sudah terdaftar tapi belum dikonfirmasi: Supabase membalas "sukses" dengan identities kosong
    if (data.user && data.user.identities && data.user.identities.length === 0) {
      throw new Error("Email sudah terdaftar, silakan masuk");
    }
    if (!data.session) return { needsConfirmation: true };
    const p = await fetchProfile(data.user.id);
    return {
      user: p && { id: p.id, email: data.user.email, name: p.name, phone: p.phone, role: p.role },
    };
  }

  async function logout() {
    await supabase.auth.signOut();
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);
