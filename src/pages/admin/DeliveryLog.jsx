import { useState } from "react";
import { usePagedSubscriptions, PAGE_SIZE } from "../../hooks/usePagedSubscriptions";
import Pagination from "../../components/Pagination";
import { useCatering } from "../../context/CateringContext";
import { summarize, TOTAL } from "../../lib/subscription";
import DeliveryGrid from "../../components/DeliveryGrid";
import ProgressBar from "../../components/ProgressBar";

const ACTIONS = [
  { status: "delivered", label: "Terkirim", cls: "bg-green-600" },
  { status: "holiday", label: "Libur", cls: "bg-yellow-500" },
  { status: "failed", label: "Gagal", cls: "bg-red-500" },
  { status: "pending", label: "Reset", cls: "bg-stone-500" },
];

export default function DeliveryLog() {
  const {
    error,
    updateDeliveryStatus,
    dayOffs,
    resolveDayOff,
    applyOwnerHoliday,
    scheduleChanges,
    resolveScheduleChange,
  } = useCatering();

  const [selected, setSelected] = useState({}); // { [subId]: date }
  const [subsPage, setSubsPage] = useState(0);
  const [subsStatus, setSubsStatus] = useState("aktif");
  const subsList = usePagedSubscriptions({ page: subsPage, status: subsStatus });
  const [ownerHolidayDate, setOwnerHolidayDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [ownerHolidayReason, setOwnerHolidayReason] = useState("");
  const [ownerHolidayNotice, setOwnerHolidayNotice] = useState("");

  function apply(subId, status) {
    const date = selected[subId];
    if (!date) return;
    updateDeliveryStatus(subId, date, status);
  }

  async function handleOwnerHoliday(e) {
    e.preventDefault();
    if (!ownerHolidayDate) return;
    const count = await applyOwnerHoliday(
      ownerHolidayDate,
      ownerHolidayReason.trim() || "Libur / kendala dari pemilik"
    );
    if (count === null) {
      setOwnerHolidayNotice("Gagal mencatat libur pemilik. Coba lagi.");
      return;
    }
    setOwnerHolidayNotice(
      count > 0
        ? `Libur pemilik tanggal ${ownerHolidayDate} dicatat untuk ${count} langganan aktif.`
        : `Tidak ada jadwal aktif pada tanggal ${ownerHolidayDate}.`
    );
    setOwnerHolidayReason("");
  }

  return (
    <div className="space-y-8">
      {error && (
        <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">
          {error}
        </p>
      )}

      {/* Bagian 1: Persetujuan Libur Pelanggan */}
      <section className="space-y-3">
        <h1 className="text-2xl font-extrabold">Pengajuan Libur Pelanggan</h1>
        {dayOffs.length === 0 ? (
          <p className="text-sm text-stone-500">Belum ada pengajuan libur.</p>
        ) : (
          <div className="space-y-2">
            {dayOffs.map((d) => (
              <div
                key={d.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-stone-200 bg-white p-4"
              >
                <div>
                  <p className="font-bold">
                    {d.customer} • <span className="text-abi-red">{d.date}</span>
                  </p>
                  <p className="text-xs text-stone-600">
                    Alasan: {d.reason || "Tidak ada keterangan"}
                  </p>
                </div>

                {d.status === "menunggu" ? (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => resolveDayOff(d.id, "disetujui")}
                      className="rounded-full bg-abi-green px-3.5 py-1 text-xs font-bold text-white hover:bg-green-800"
                    >
                      Setujui & Jadwalkan Pengganti
                    </button>
                    <button
                      type="button"
                      onClick={() => resolveDayOff(d.id, "ditolak")}
                      className="rounded-full bg-abi-red px-3.5 py-1 text-xs font-bold text-white hover:bg-red-700"
                    >
                      Tolak
                    </button>
                  </div>
                ) : (
                  <span
                    className={
                      "rounded-full px-3 py-1 text-xs font-bold uppercase " +
                      (d.status === "disetujui"
                        ? "bg-green-100 text-green-800"
                        : "bg-red-100 text-red-800")
                    }
                  >
                    {d.status}
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Bagian 2: Persetujuan Perubahan Jadwal */}
      <section className="space-y-3">
        <h2 className="text-xl font-extrabold">Pengajuan Perubahan Jadwal</h2>
        {scheduleChanges.length === 0 ? (
          <p className="text-sm text-stone-500">Belum ada pengajuan perubahan jadwal.</p>
        ) : (
          <div className="space-y-2">
            {scheduleChanges.map((c) => (
              <div
                key={c.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-stone-200 bg-white p-4"
              >
                <div>
                  <p className="font-bold">
                    {c.customer} •{" "}
                    <span className="text-abi-green">
                      {c.fromSchedule} → {c.toSchedule}
                    </span>
                  </p>
                  <p className="text-xs text-stone-600">
                    Alasan: {c.reason || "Tidak ada keterangan"}
                  </p>
                </div>

                {c.status === "menunggu" ? (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => resolveScheduleChange(c.id, "disetujui")}
                      className="rounded-full bg-abi-green px-3.5 py-1 text-xs font-bold text-white hover:bg-green-800"
                    >
                      Setujui
                    </button>
                    <button
                      type="button"
                      onClick={() => resolveScheduleChange(c.id, "ditolak")}
                      className="rounded-full bg-abi-red px-3.5 py-1 text-xs font-bold text-white hover:bg-red-700"
                    >
                      Tolak
                    </button>
                  </div>
                ) : (
                  <span
                    className={
                      "rounded-full px-3 py-1 text-xs font-bold uppercase " +
                      (c.status === "disetujui"
                        ? "bg-green-100 text-green-800"
                        : "bg-red-100 text-red-800")
                    }
                  >
                    {c.status}
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Bagian 3: Catat Libur Pemilik (Massal) */}
      <section className="space-y-3 rounded-2xl border border-yellow-300 bg-yellow-50 p-5">
        <div>
          <h2 className="text-lg font-extrabold text-stone-900">
            Catat Libur Pemilik / Kendala Operasional
          </h2>
          <p className="text-xs text-stone-600">
            Terapkan libur ke semua pelanggan yang terjadwal pada tanggal tertentu. Hari pengganti ditambahkan otomatis.
          </p>
        </div>

        <form onSubmit={handleOwnerHoliday} className="flex flex-wrap items-end gap-3">
          <label className="block">
            <span className="mb-1 block text-xs font-semibold">Tanggal Libur</span>
            <input
              type="date"
              required
              value={ownerHolidayDate}
              onChange={(e) => setOwnerHolidayDate(e.target.value)}
              className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm"
            />
          </label>
          <label className="block flex-1 min-w-[200px]">
            <span className="mb-1 block text-xs font-semibold">Keterangan (opsional)</span>
            <input
              type="text"
              value={ownerHolidayReason}
              onChange={(e) => setOwnerHolidayReason(e.target.value)}
              placeholder="Contoh: Hari Raya / kendala dapur"
              className="w-full rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm"
            />
          </label>
          <button
            type="submit"
            className="rounded-full bg-yellow-500 px-4 py-2 text-xs font-bold text-stone-900 hover:bg-yellow-400"
          >
            Terapkan Libur Pemilik
          </button>
        </form>
        {ownerHolidayNotice && (
          <p className="text-xs font-semibold text-abi-green">{ownerHolidayNotice}</p>
        )}
      </section>

      {/* Bagian 4: Catat Pengantaran Harian */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-2xl font-extrabold">Catat Pengantaran</h2>
          <select
            value={subsStatus}
            onChange={(e) => {
              setSubsStatus(e.target.value);
              setSubsPage(0);
            }}
            className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm"
          >
            <option value="aktif">Langganan Aktif</option>
            <option value="selesai">Langganan Selesai</option>
            <option value="semua">Semua</option>
          </select>
        </div>

        {subsList.error && <p className="text-sm font-semibold text-red-700">{subsList.error}</p>}
        {subsList.loading && <p className="text-sm text-stone-500">Memuat data...</p>}
        {!subsList.loading && subsList.rows.length === 0 && (
          <p className="text-sm text-stone-500">Belum ada langganan pada kategori ini.</p>
        )}

        {subsList.rows.map((sub) => {
          const s = summarize(sub.deliveries);
          return (
            <div key={sub.id} className="space-y-3 rounded-2xl border border-stone-200 bg-white p-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="font-bold">
                  {sub.customer}{" "}
                  <span className="font-normal text-stone-600">
                    • {sub.pkg} • {sub.schedule}
                  </span>
                </p>
                {sub.preference && sub.preference !== "-" && (
                  <span className="rounded-md bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-900">
                    Preferensi: {sub.preference}
                  </span>
                )}
              </div>

              <ProgressBar percent={s.percent} label={`${s.delivered} / ${TOTAL} terkirim`} />

              <DeliveryGrid
                deliveries={sub.deliveries}
                selectedDate={selected[sub.id]}
                onPick={(d) => setSelected({ ...selected, [sub.id]: d.date })}
              />

              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm">
                  Tanggal dipilih: <b>{selected[sub.id] || "-"}</b>
                </span>
                {ACTIONS.map((a) => (
                  <button
                    key={a.status}
                    onClick={() => apply(sub.id, a.status)}
                    disabled={!selected[sub.id]}
                    className={`rounded-full px-3 py-1 text-sm font-bold text-white disabled:opacity-40 ${a.cls}`}
                  >
                    {a.label}
                  </button>
                ))}
              </div>
            </div>
          );
        })}

        <Pagination page={subsPage} pageSize={PAGE_SIZE} total={subsList.total} onChange={setSubsPage} />
      </section>
    </div>
  );
}