import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { supabase } from "../lib/supabase";
import { useAuth } from "./AuthContext";
import {
  mapSubscription,
  mapDayOff,
  mapScheduleChange,
  mapNotification,
} from "../lib/mappers";

// CateringContext versi Supabase (Orang 3).
// - Pelanggan: `subscriptions` berisi langganan miliknya sendiri (RLS memastikan tidak ada data orang lain).
// - Admin: `subscriptions` kosong. Daftar langganan admin diambil per halaman lewat
//   hooks/usePagedSubscriptions (20 data/halaman). Context hanya menyediakan aksi + `dataVersion`.
// - Semua perubahan status pengantaran / libur / jadwal HARUS lewat RPC (supabase/rpc.sql).

const CateringContext = createContext(null);

const LIST_LIMIT = 50; // jumlah pengajuan libur / ubah jadwal terbaru yang dimuat
const NOTIF_LIMIT = 30;
const EMPTY = {
  forUser: null,
  subscriptions: [],
  dayOffs: [],
  scheduleChanges: [],
  notifications: [],
};

function friendlyError(err) {
  const msg = err?.message || "";
  if (msg.includes("Hanya admin")) return "Aksi ini hanya bisa dilakukan oleh admin.";
  if (msg.toLowerCase().includes("failed to fetch")) return "Tidak bisa terhubung ke server.";
  return msg || "Terjadi kesalahan. Coba lagi.";
}

export function CateringProvider({ children }) {
  const { user } = useAuth();
  const userId = user?.id ?? null;
  const role = user?.role ?? null;

  const [data, setData] = useState(EMPTY);
  const [dataVersion, setDataVersion] = useState(0);
  const [error, setError] = useState("");
  const requestId = useRef(0);

  const bump = useCallback(() => setDataVersion((v) => v + 1), []);

  // Muat data milik user yang sedang login. Diulang saat dataVersion berubah.
  useEffect(() => {
    if (!userId) return;
    const id = ++requestId.current;

    const subsQuery =
      role === "customer"
        ? supabase
            .from("subscriptions")
            .select("*, profiles(name), deliveries(*)")
            .order("created_at", { ascending: false })
            .order("delivery_date", { referencedTable: "deliveries", ascending: true })
            .range(0, LIST_LIMIT - 1)
        : Promise.resolve({ data: [], error: null });

    Promise.all([
      subsQuery,
      supabase
        .from("day_offs")
        .select("*, profiles(name)")
        .order("created_at", { ascending: false })
        .range(0, LIST_LIMIT - 1),
      supabase
        .from("schedule_changes")
        .select("*, profiles(name)")
        .order("created_at", { ascending: false })
        .range(0, LIST_LIMIT - 1),
      supabase
        .from("notifications")
        .select("*")
        .order("created_at", { ascending: false })
        .range(0, NOTIF_LIMIT - 1),
    ]).then(([subs, offs, changes, notifs]) => {
      if (id !== requestId.current) return; // permintaan lama, abaikan
      const failed = [subs, offs, changes, notifs].find((r) => r.error);
      if (failed) setError(friendlyError(failed.error));
      setData({
        forUser: userId,
        subscriptions: (subs.data || []).map(mapSubscription),
        dayOffs: (offs.data || []).map(mapDayOff),
        scheduleChanges: (changes.data || []).map(mapScheduleChange),
        notifications: (notifs.data || []).map(mapNotification),
      });
    });
  }, [userId, role, dataVersion]);

  // Segarkan data saat tab browser kembali dibuka (notifikasi / status terbaru)
  useEffect(() => {
    if (!userId) return;
    const onVisible = () => {
      if (document.visibilityState === "visible") bump();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [userId, bump]);

  const current = data.forUser === userId ? data : EMPTY;
  const loading = userId !== null && data.forUser !== userId;

  async function callRpc(name, args) {
    setError("");
    const { data: res, error: err } = await supabase.rpc(name, args);
    if (err) {
      setError(friendlyError(err));
      return { ok: false, data: null };
    }
    bump();
    return { ok: true, data: res };
  }

  async function notifyAdmin(type, title, message) {
    const { error: err } = await supabase
      .from("notifications")
      .insert({ target_role: "admin", user_id: null, type, title, message });
    if (err) console.warn("Gagal mengirim notifikasi ke admin:", err.message);
  }

  // ---------- Aksi admin (lewat RPC) ----------

  // Signature sama seperti versi lama: (subId, date, status)
  async function updateDeliveryStatus(subId, date, status) {
    setError("");
    const { data: row, error: findErr } = await supabase
      .from("deliveries")
      .select("id")
      .eq("subscription_id", subId)
      .eq("delivery_date", date)
      .maybeSingle();
    if (findErr || !row) {
      setError(findErr ? friendlyError(findErr) : "Tanggal pengantaran tidak ditemukan.");
      return { ok: false };
    }
    return callRpc("update_delivery_status", { p_delivery_id: row.id, p_status: status });
  }

  // Mengembalikan jumlah langganan terdampak, atau null jika gagal
  async function applyOwnerHoliday(date, reason = "Libur dari pemilik") {
    if (!date) return null;
    const res = await callRpc("apply_owner_holiday", { p_date: date, p_reason: reason });
    return res.ok ? Number(res.data) || 0 : null;
  }

  function resolveDayOff(dayOffId, decision) {
    return callRpc("resolve_day_off", { p_dayoff_id: dayOffId, p_decision: decision });
  }

  function resolveScheduleChange(changeId, decision) {
    return callRpc("resolve_schedule_change", { p_change_id: changeId, p_decision: decision });
  }

  // ---------- Aksi pelanggan (insert langsung, dijaga RLS) ----------

  async function requestDayOff({ subId, date, reason }) {
    setError("");
    if (!userId || !subId || !date) return { ok: false };
    const { error: err } = await supabase.from("day_offs").insert({
      subscription_id: subId,
      user_id: userId,
      date,
      reason: reason || "",
    });
    if (err) {
      setError(friendlyError(err));
      return { ok: false };
    }
    await notifyAdmin(
      "dayoff",
      "Pengajuan Libur Baru",
      `${user.name} mengajukan libur pada ${date}${reason ? ` (${reason})` : ""}.`
    );
    bump();
    return { ok: true };
  }

  async function requestScheduleChange({ subId, fromSchedule, toSchedule, reason }) {
    setError("");
    if (!userId || !subId) return { ok: false };
    const { error: err } = await supabase.from("schedule_changes").insert({
      subscription_id: subId,
      user_id: userId,
      from_schedule: fromSchedule,
      to_schedule: toSchedule,
      reason: reason || "",
    });
    if (err) {
      setError(friendlyError(err));
      return { ok: false };
    }
    await notifyAdmin(
      "schedule",
      "Pengajuan Perubahan Jadwal",
      `${user.name} ingin mengubah jadwal dari ${fromSchedule} ke ${toSchedule}.`
    );
    bump();
    return { ok: true };
  }

  // ---------- Notifikasi ----------

  async function markNotificationRead(id) {
    setData((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
    const { error: err } = await supabase.from("notifications").update({ is_read: true }).eq("id", id);
    if (err) console.warn("Gagal menandai notifikasi:", err.message);
  }

  // Parameter diterima agar kompatibel dengan pemanggilan lama; RLS sudah menyaring per pengguna.
  async function markAllNotificationsRead() {
    const ids = current.notifications.filter((n) => !n.read).map((n) => n.id);
    if (ids.length === 0) return;
    setData((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
    const { error: err } = await supabase.from("notifications").update({ is_read: true }).in("id", ids);
    if (err) console.warn("Gagal menandai notifikasi:", err.message);
  }

  // ---------- SEMENTARA (bagian Orang 2) ----------
  // Pesanan & verifikasi pembayaran dikerjakan Orang 2 (Order.jsx, Payments.jsx).
  // Stub ini hanya agar halaman lama tidak crash sebelum bagian Orang 2 di-merge.
  // HAPUS ketiga stub ini setelah Order.jsx dan Payments.jsx memakai Supabase langsung.
  const payments = [];
  const createOrder = () => console.warn("createOrder: belum disambung ke Supabase (tugas Orang 2).");
  const verifyPayment = () => console.warn("verifyPayment: belum disambung ke Supabase (tugas Orang 2).");
  const resetDemoData = () => {};

  return (
    <CateringContext.Provider
      value={{
        subscriptions: current.subscriptions,
        dayOffs: current.dayOffs,
        scheduleChanges: current.scheduleChanges,
        notifications: current.notifications,
        loading,
        error,
        clearError: () => setError(""),
        dataVersion,
        refresh: bump,
        updateDeliveryStatus,
        applyOwnerHoliday,
        resolveDayOff,
        resolveScheduleChange,
        requestDayOff,
        requestScheduleChange,
        markNotificationRead,
        markAllNotificationsRead,
        // stub sementara (Orang 2)
        payments,
        createOrder,
        verifyPayment,
        resetDemoData,
      }}
    >
      {children}
    </CateringContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export const useCatering = () => useContext(CateringContext);