import { useState } from "react";
import { Link } from "react-router-dom";
import { useCatering } from "../../context/CateringContext";
import { SCHEDULES } from "../../data/packages";
import { summarize, TOTAL, STATUS_STYLE, STATUS_LABEL } from "../../lib/subscription";
import ProgressBar from "../../components/ProgressBar";
import DeliveryGrid from "../../components/DeliveryGrid";

export default function CustomerDashboard() {
  const { subscriptions, scheduleChanges, requestScheduleChange, loading, error } = useCatering();

  // Context hanya berisi langganan milik pelanggan yang login (dijaga RLS), tanpa fallback data orang lain
  const list = subscriptions;
  const [selectedIndex, setSelectedIndex] = useState(0);

  const sub = list[selectedIndex] || list[0] || null;
  const s = sub ? summarize(sub.deliveries) : null;

  const [newSchedule, setNewSchedule] = useState(SCHEDULES[0].label);
  const [scheduleReason, setScheduleReason] = useState("");

  const myScheduleChanges = sub ? scheduleChanges.filter((c) => c.subId === sub.id) : [];

  function handleScheduleSubmit(e) {
    e.preventDefault();
    if (!sub || !newSchedule || newSchedule === sub.schedule) return;
    requestScheduleChange({
      subId: sub.id,
      fromSchedule: sub.schedule,
      toSchedule: newSchedule,
      reason: scheduleReason.trim(),
    });
    setScheduleReason("");
  }

  if (loading) {
    return <p className="text-sm text-stone-500">Memuat data langgananmu...</p>;
  }

  if (!sub) {
    return (
      <div className="space-y-3 rounded-2xl border border-stone-200 bg-white p-6 text-center">
        <h1 className="text-xl font-extrabold">Belum ada langganan aktif</h1>
        <p className="text-sm text-stone-600">
          Langganan muncul di sini setelah pembayaranmu diverifikasi oleh pemilik.
        </p>
        <Link
          to="/pesan"
          className="inline-block rounded-full bg-abi-red px-4 py-1.5 text-sm font-bold text-white hover:bg-red-700"
        >
          Pesan Sekarang
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-extrabold">Langganan Saya</h1>
        <Link
          to="/pesan"
          className="rounded-full bg-abi-red px-4 py-1.5 text-sm font-bold text-white hover:bg-red-700"
        >
          + Perpanjang / Pesan Baru
        </Link>
      </div>

      {error && (
        <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">
          {error}
        </p>
      )}

      {list.length > 1 && (
        <div className="flex flex-wrap gap-2">
          {list.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedIndex(idx)}
              className={
                "rounded-full px-3 py-1 text-xs font-bold " +
                (idx === selectedIndex
                  ? "bg-abi-green text-white"
                  : "border border-stone-300 bg-white text-stone-700")
              }
            >
              {item.pkg} (#{idx + 1})
            </button>
          ))}
        </div>
      )}

      <section className="space-y-3 rounded-2xl border border-stone-200 bg-white p-5">
        <p className="font-bold">
          {sub.pkg} • Jadwal {sub.schedule}
        </p>
        <ProgressBar percent={s.percent} label={`${s.delivered} dari ${TOTAL} pengantaran`} />
        <p className="text-sm text-stone-600">
          Sisa jatah: <b>{s.remaining}</b> pengantaran
          {s.replacements > 0 && (
            <span className="ml-2 text-xs text-blue-700">
              • {s.replacements} hari pengganti terjadwal
            </span>
          )}
          {s.done && (
            <span className="ml-2 rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-bold text-green-800">
              Paket Selesai
            </span>
          )}
        </p>
        {(sub.address || sub.preference) && (
          <div className="border-t border-stone-100 pt-2 text-xs text-stone-600">
            {sub.address && <p><b>Alamat:</b> {sub.address}</p>}
            {sub.preference && <p><b>Preferensi / Alergi:</b> {sub.preference}</p>}
          </div>
        )}
      </section>

      <section>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-bold">Kalender Pengantaran</h2>
          <div className="flex flex-wrap gap-1.5 text-[11px]">
            {Object.keys(STATUS_LABEL).map((key) => (
              <span key={key} className={`rounded px-2 py-0.5 font-medium ${STATUS_STYLE[key]}`}>
                {STATUS_LABEL[key]}
              </span>
            ))}
          </div>
        </div>

        <DeliveryGrid deliveries={sub.deliveries} />
        <p className="mt-2 text-xs text-stone-500">
          Kalender hanya bisa dilihat. Perubahan dicatat oleh pemilik setelah konfirmasi.
        </p>
      </section>

      {/* Ajukan Perubahan Jadwal */}
      <section className="space-y-3 rounded-2xl border border-stone-200 bg-white p-5">
        <h2 className="font-bold">Ajukan Perubahan Jadwal</h2>
        <form onSubmit={handleScheduleSubmit} className="flex flex-wrap items-end gap-3">
          <label className="block flex-1 min-w-[180px]">
            <span className="mb-1 block text-xs font-semibold text-stone-600">Jadwal Baru</span>
            <select
              value={newSchedule}
              onChange={(e) => setNewSchedule(e.target.value)}
              className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm"
            >
              {SCHEDULES.map((sc) => (
                <option key={sc.id} value={sc.label}>
                  {sc.label}
                </option>
              ))}
            </select>
          </label>
          <label className="block flex-1 min-w-[200px]">
            <span className="mb-1 block text-xs font-semibold text-stone-600">Alasan (opsional)</span>
            <input
              type="text"
              value={scheduleReason}
              onChange={(e) => setScheduleReason(e.target.value)}
              placeholder="Contoh: Jadwal kuliah berubah"
              className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm"
            />
          </label>
          <button
            type="submit"
            disabled={newSchedule === sub.schedule}
            className="rounded-full bg-abi-green px-4 py-2 text-sm font-bold text-white hover:bg-green-800 disabled:opacity-40"
          >
            Ajukan Ubah Jadwal
          </button>
        </form>

        {myScheduleChanges.length > 0 && (
          <ul className="space-y-1.5 pt-2">
            {myScheduleChanges.map((c) => (
              <li
                key={c.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-abi-cream px-3 py-2 text-xs"
              >
                <span>
                  {c.fromSchedule} → <b>{c.toSchedule}</b>
                  {c.reason && ` • ${c.reason}`}
                </span>
                <span
                  className={
                    "rounded-full px-2 py-0.5 font-bold uppercase " +
                    (c.status === "disetujui"
                      ? "bg-green-100 text-green-800"
                      : c.status === "ditolak"
                      ? "bg-red-100 text-red-800"
                      : "bg-yellow-100 text-yellow-800")
                  }
                >
                  {c.status}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}