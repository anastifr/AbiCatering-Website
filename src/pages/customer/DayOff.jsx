import { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { useCatering } from "../../context/CateringContext";

export default function DayOff() {
  const { user } = useAuth();
  const { subscriptions, dayOffs, requestDayOff } = useCatering();

  const mySub =
    subscriptions.find((s) => s.customer === user?.name) || subscriptions[0];

  const myRequests = dayOffs.filter((d) => d.customer === (user?.name || "Pelanggan Demo"));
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
    if (!effectiveDate || blockedDates.has(effectiveDate)) return;
    requestDayOff({
      customer: user?.name || "Pelanggan Demo",
      date: effectiveDate,
      reason: reason.trim(),
    });
    setReason("");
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
