import { Link } from "react-router-dom";
import { PACKAGES, WEEKLY_MENU, SCHEDULES, rupiah } from "../data/packages";

export default function Packages() {
  return (
    <div className="space-y-10">
      <div>
        <h1 className="mb-2 text-3xl font-extrabold text-stone-900">Paket Catering</h1>
        <p className="mb-6 text-sm text-stone-600">
          Satu kali pengantaran berisi 2 porsi makanan (untuk 2x makan per hari).
        </p>

        <div className="grid gap-4 sm:grid-cols-3">
          {PACKAGES.map((p) => (
            <div
              key={p.id}
              className={`flex flex-col rounded-2xl border border-black/5 p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${p.color}`}
            >
              <h2 className="text-lg font-bold">{p.name}</h2>
              <p className="mt-3 text-2xl font-extrabold">{rupiah(p.price)}</p>
              <p className="mt-1 flex-1 text-sm opacity-90">{p.note}</p>
              <Link
                to={`/pesan?paket=${p.id}`}
                className="mt-5 rounded-full bg-white px-4 py-2 text-center text-sm font-bold text-stone-900 shadow-sm transition hover:bg-abi-yellow"
              >
                Pilih paket
              </Link>
            </div>
          ))}
        </div>
      </div>

      {/* Menu Mingguan (Senin-Minggu) */}
      <section className="rounded-2xl border border-yellow-300/70 bg-white p-6 shadow-sm">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-xl font-extrabold text-abi-red">
            Paketan Menu Ayam Setiap Hari
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {["Halal", "Bergizi", "Dimasak Setiap Hari"].map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-green-100 px-3 py-0.5 text-xs font-bold text-abi-green"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {WEEKLY_MENU.map((item) => (
            <div
              key={item.day}
              className="rounded-xl border border-amber-200/80 bg-gradient-to-b from-abi-cream to-amber-50/70 p-3.5"
            >
              <span className="inline-block rounded-full bg-abi-red px-2.5 py-0.5 text-xs font-bold text-white">
                {item.day}
              </span>
              <p className="mt-2 font-bold text-stone-900">{item.menu}</p>
              <p className="text-xs text-stone-600">{item.side}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Info Jadwal & Wadah */}
      <section className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
          <h3 className="font-bold text-abi-green">Pilihan Jadwal Pengantaran</h3>
          <ul className="mt-2 space-y-1 text-sm text-stone-700">
            {SCHEDULES.map((s) => (
              <li key={s.id}>• {s.label}</li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
          <h3 className="font-bold text-abi-red">Sistem Rantang & Libur</h3>
          <ul className="mt-2 space-y-1 text-sm text-stone-700">
            <li>• Rantang disediakan ABI Catering (atau kemasan plastik jika tanpa rantang).</li>
            <li>• Pelanggan wajib mengeluarkan rantang setiap hari pengantaran.</li>
            <li>• Libur yang dikonfirmasi tidak mengurangi jatah 28 kali pengantaran.</li>
          </ul>
        </div>
      </section>
    </div>
  );
}
