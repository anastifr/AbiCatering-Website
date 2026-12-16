import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useCatering } from "../../context/CateringContext";

export default function DayOff() {
  const { user } = useAuth();
  const { subscriptions, dayOffs, requestDayOff, loading, error } = useCatering();

  // Hanya langganan aktif milik pelanggan ini (tanpa fallback ke data orang lain)
  const mySub = subscriptions.find((s) => s.status === "aktif") || null;

  const myRequests = dayOffs.filter((d) => d.userId === user?.id);
  const blockedDates = new Set(
    myRequests.filter((r) => r.status !== "ditolak").map((r) => r.date)
  );

  // Ambil daftar tanggal yang masih berstatus "pending" atau "replacement" dan belum diajukan
  const availableDates = mySub
    ? mySub.deliveries.filter(
        (d) => (d.status === "pending" || d.status === "replacement") && !blockedDates.has(d.date)
      )
    : [];

  const [date, setDate] = useState(availableDates[0]?.date || "");
  const [reason, setReason] = useState("");

  const effectiveDate =
    availableDates.length > 0
      ? availableDates.some((d) => d.date === date)
        ? date
        : availableDates[0].date
      : date;

  function submit(e) {
    e.preventDefault();
    if (!mySub || !effectiveDate || blockedDates.has(effectiveDate)) return;
    requestDayOff({
      subId: mySub.id,
      date: effectiveDate,
      reason: reason.trim(),
    });
    setReason("");
  }

  if (loading) return <p className="text-sm text-stone-500">Memuat data...</p>;

  if (!mySub) {
    return (
      <div className="max-w-lg space-y-3 rounded-2xl border border-stone-200 bg-white p-6">
        <h1 className="text-xl font-extrabold">Belum ada langganan aktif</h1>
        <p className="text-sm text-stone-600">
          Pengajuan libur bisa dilakukan setelah langgananmu aktif.
        </p>
        <Link to="/pesan" className="inline-block rounded-full bg-abi-red px-4 py-1.5 text-sm font-bold text-white">
          Pesan Sekarang
        </Link>
      </div>
    );
  }

  const field = "w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm";

  return (
    <div className="max-w-lg space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold">Ajukan Libur</h1>
        <p className="mt-1 text-sm text-stone-600">
          Libur yang disetujui tidak mengurangi jatah 28 kali pengantaran. Hari pengganti dijadwalkan otomatis di akhir periode.
        </p>
      </div>

      {error && (
        <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">
          {error}
        </p>
      )}

      <form onSubmit={submit} className="space-y-3 rounded-2xl border border-stone-200 bg-white p-5">
        <label className="block">
          <span className="mb-1 block text-sm font-semibold">Pilih Tanggal Terjadwal</span>
          {availableDates.length > 0 ? (
            <select
              required
              value={effectiveDate}
              onChange={(e) => setDate(e.target.value)}
              className={field}
            >
              {availableDates.map((d) => (
                <option key={d.date} value={d.date}>
                  {d.date} ({d.status === "replacement" ? "Hari Pengganti" : "Terjadwal"})
                </option>
              ))}
            </select>
          ) : (
            <input
              type="date"
              required
              value={effectiveDate}
              onChange={(e) => setDate(e.target.value)}
              className={field}
            />
          )}
        </label>

        <label className="block">
          <span className="mb-1 block text-sm font-semibold">Alasan (opsional)</span>
          <input
            placeholder="Contoh: Pulang kampung / keluar kota"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className={field}
          />
        </label>

        <button className="rounded-full bg-abi-red px-5 py-2 text-sm font-bold text-white hover:bg-red-700">
          Ajukan Libur
        </button>
      </form>

      <div className="space-y-2">
        <h2 className="font-bold">Riwayat Pengajuan Libur</h2>
        {myRequests.length === 0 ? (
          <p className="text-sm text-stone-500">Belum ada pengajuan libur.</p>
        ) : (
          <ul className="space-y-2">
            {myRequests.map((d) => (
              <li
                key={d.id}
                className="flex items-center justify-between rounded-lg border border-stone-200 bg-white px-3.5 py-2.5 text-sm"
              >
                <span>
                  <b>{d.date}</b> {d.reason && `• ${d.reason}`}
                </span>
                <span
                  className={
                    "rounded-full px-2.5 py-0.5 text-xs font-bold uppercase " +
                    (d.status === "disetujui"
                      ? "bg-green-100 text-green-800"
                      : d.status === "ditolak"
                      ? "bg-red-100 text-red-800"
                      : "bg-yellow-100 text-yellow-800")
                  }
                >
                  {d.status}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}