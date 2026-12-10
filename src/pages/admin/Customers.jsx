import { useState } from "react";
import { useCatering } from "../../context/CateringContext";
import { summarize, TOTAL } from "../../lib/subscription";

export default function Customers() {
  const { subscriptions } = useCatering();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("semua"); // semua | aktif | selesai

  const filtered = subscriptions.filter((sub) => {
    const s = summarize(sub.deliveries);
    if (filter === "aktif" && s.done) return false;
    if (filter === "selesai" && !s.done) return false;
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return (
      sub.customer.toLowerCase().includes(q) ||
      sub.pkg.toLowerCase().includes(q) ||
      (sub.address || "").toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold">Data Pelanggan</h1>
          <p className="text-sm text-stone-600">
            Pantau paket aktif, preferensi makanan, sisa jatah, dan hari pengganti setiap pelanggan.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari nama / paket / alamat..."
            className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm"
          />
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm"
          >
            <option value="semua">Semua Status</option>
            <option value="aktif">Aktif</option>
            <option value="selesai">Selesai</option>
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className="rounded-xl border border-stone-200 bg-white p-6 text-center text-sm text-stone-500">
          Tidak ada data pelanggan yang cocok.
        </p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((sub) => {
            const s = summarize(sub.deliveries);
            return (
              <div
                key={sub.id}
                className="space-y-2 rounded-2xl border border-stone-200 bg-white p-5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="text-lg font-bold text-stone-900">{sub.customer}</h2>
                    <p className="text-xs font-medium text-stone-600">
                      {sub.pkg} • Jadwal {sub.schedule}
                    </p>
                  </div>
                  <span
                    className={
                      "rounded-full px-2.5 py-0.5 text-xs font-bold " +
                      (s.done
                        ? "bg-green-100 text-green-800"
                        : "bg-yellow-100 text-yellow-800")
                    }
                  >
                    {s.done ? "Selesai" : "Aktif"}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 rounded-xl bg-abi-cream p-3 text-center text-xs">
                  <div>
                    <p className="text-stone-500">Terkirim</p>
                    <p className="text-base font-extrabold text-abi-green">
                      {s.delivered}/{TOTAL}
                    </p>
                  </div>
                  <div>
                    <p className="text-stone-500">Sisa Jatah</p>
                    <p className="text-base font-extrabold text-stone-900">{s.remaining}</p>
                  </div>
                  <div>
                    <p className="text-stone-500">Hari Pengganti</p>
                    <p className="text-base font-extrabold text-blue-700">{s.replacements}</p>
                  </div>
                </div>

                <div className="space-y-1 pt-1 text-xs text-stone-600">
                  <p>
                    <b>Alamat:</b> {sub.address || "-"}
                  </p>
                  <p>
                    <b>Preferensi / Alergi:</b> {sub.preference || "-"}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
