import { Link } from "react-router-dom";
import AbiMascot from "../components/AbiMascot";

const steps = [
  "Pilih paket",
  "Pesan",
  "Transfer & unggah bukti",
  "Verifikasi pemilik",
  "Langganan aktif",
  "28 pengantaran",
];

const highlights = [
  {
    badge: "2x Makan",
    title: "2 Porsi / Pengantaran",
    desc: "Satu kali pengantaran berisi 2 porsi makanan bergizi untuk kebutuhan makan harianmu.",
  },
  {
    badge: "Rantang",
    title: "Wadah Disediakan",
    desc: "Rantang disediakan oleh ABI Catering, atau kemasan plastik rapi bila tanpa rantang.",
  },
  {
    badge: "Anti Hangus",
    title: "Jatah 28 Kali Aman",
    desc: "Libur yang dikonfirmasi dan kendala tidak mengurangi jatah 28 pengantaran.",
  },
];

export default function Home() {
  return (
    <div className="space-y-12">
      <section className="relative overflow-hidden rounded-3xl border border-yellow-300/70 bg-gradient-to-br from-abi-sand via-amber-100 to-yellow-200 p-8 shadow-sm sm:p-12">
        <div className="flex flex-col items-center gap-8 md:flex-row md:justify-between">
          <div className="max-w-xl">
            <div className="flex flex-wrap gap-2">
              {["Halal", "Sehat", "Murah"].map((tag) => (
                <span
                  key={tag}
                  className="inline-block rounded-full bg-abi-green px-3.5 py-1 text-xs font-bold tracking-wide text-white shadow-sm"
                >
                  {tag}
                </span>
              ))}
            </div>
            <h1 className="mt-4 text-4xl font-extrabold leading-tight text-abi-red sm:text-5xl">
              Catering langganan,<br />tanpa ribet catat di buku.
            </h1>
            <p className="mt-4 text-base text-stone-700">
              Pesan paket harian, pantau sisa jatah 28 pengantaran, ubah jadwal, dan ajukan libur langsung dari website.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/pesan"
                className="rounded-full bg-abi-red px-6 py-2.5 font-bold text-white shadow-md transition hover:bg-abi-red-dark"
              >
                Pesan Sekarang
              </Link>
              <Link
                to="/paket"
                className="rounded-full border-2 border-abi-red bg-white/80 px-6 py-2.5 font-bold text-abi-red transition hover:bg-white"
              >
                Lihat Paket & Menu
              </Link>
            </div>
          </div>

          <div className="shrink-0">
            <AbiMascot className="h-48 w-48 drop-shadow-md sm:h-56 sm:w-56" />
          </div>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        {highlights.map((h) => (
          <div
            key={h.title}
            className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm transition hover:border-yellow-300 hover:shadow-md"
          >
            <span className="inline-block rounded-full bg-yellow-100 px-2.5 py-0.5 text-xs font-bold text-abi-red">
              {h.badge}
            </span>
            <h2 className="mt-2 text-lg font-bold text-abi-green">{h.title}</h2>
            <p className="mt-1 text-sm text-stone-600">{h.desc}</p>
          </div>
        ))}
      </section>

      <section>
        <h2 className="mb-4 text-2xl font-extrabold text-stone-900">Cara Berlangganan</h2>
        <ol className="grid gap-3 sm:grid-cols-3">
          {steps.map((s, i) => (
            <li
              key={s}
              className="flex items-center gap-3 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-abi-sand text-lg font-extrabold text-abi-red">
                {i + 1}
              </span>
              <p className="font-semibold text-stone-800">{s}</p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
