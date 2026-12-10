import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { PACKAGES, SCHEDULES, BANK_ACCOUNTS, rupiah } from "../data/packages";
import { WA_LINK } from "../components/chatbotData";
import { useAuth } from "../context/AuthContext";
import { useCatering } from "../context/CateringContext";

// Perkecil resolusi pratinjau gambar agar tidak memenuhi kuota localStorage
function compressImage(file) {
  return new Promise((resolve) => {
    if (!file) return resolve(null);
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const maxWidth = 500;
        const scale = Math.min(1, maxWidth / img.width);
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.7));
      };
      img.onerror = () => resolve(null);
      img.src = e.target.result;
    };
    reader.onerror = () => resolve(null);
    reader.readAsDataURL(file);
  });
}

export default function Order() {
  const [params] = useSearchParams();
  const { user } = useAuth();
  const { createOrder } = useCatering();

  const initialPkg = PACKAGES.some((p) => p.id === params.get("paket"))
    ? params.get("paket")
    : PACKAGES[0].id;

  const [pkgId, setPkgId] = useState(initialPkg);
  const [customerName, setCustomerName] = useState(user?.name || "Pelanggan Demo");
  const [schedule, setSchedule] = useState(SCHEDULES[0].label);
  const [address, setAddress] = useState("");
  const [preference, setPreference] = useState("");
  const [proofFile, setProofFile] = useState(null);
  const [proofPreview, setProofPreview] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  const pkg = PACKAGES.find((p) => p.id === pkgId) || PACKAGES[0];
  const isRequestPkg = pkg.id === "request";

  async function handleFileChange(file) {
    setProofFile(file);
    if (!file) {
      setProofPreview(null);
      return;
    }
    const compressed = await compressImage(file);
    setProofPreview(compressed);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    const proofUrl = proofPreview || (await compressImage(proofFile));

    createOrder({
      customer: customerName.trim() || "Pelanggan Demo",
      pkg: pkg.name,
      amount: pkg.price,
      schedule,
      address: address.trim(),
      preference: preference.trim(),
      proofUrl,
    });

    setSubmitting(false);
    setSent(true);
  }

  if (sent) {
    return (
      <div className="mx-auto max-w-lg space-y-4 rounded-2xl border border-green-300 bg-green-100 p-6">
        <h1 className="text-xl font-bold text-green-900">Pesanan berhasil dikirim!</h1>
        <p className="text-sm text-green-800">
          Pesanan atas nama <b>{customerName}</b> ({pkg.name}) sudah masuk ke antrean verifikasi pemilik.
          Langganan 28 kali pengantaran akan aktif setelah pembayaran disetujui.
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <Link
            to="/masuk"
            className="rounded-full bg-abi-red px-4 py-2 text-sm font-bold text-white hover:bg-red-700"
          >
            Cek Simulasi di Akun Pemilik / Pelanggan
          </Link>
          <button
            type="button"
            onClick={() => {
              setSent(false);
              setAddress("");
              setPreference("");
              setProofFile(null);
              setProofPreview(null);
            }}
            className="rounded-full border border-green-800 px-4 py-2 text-sm font-semibold text-green-900 hover:bg-green-200/60"
          >
            Buat Pesanan Lagi
          </button>
        </div>
      </div>
    );
  }

  const field = "mt-1 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm";

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-lg space-y-4">
      <h1 className="text-3xl font-extrabold">Pesan Paket</h1>

      <label className="block">
        <span className="text-sm font-semibold">Nama Pemesan</span>
        <input
          type="text"
          required
          value={customerName}
          onChange={(e) => setCustomerName(e.target.value)}
          className={field}
          placeholder="Masukkan nama lengkap"
        />
      </label>

      <label className="block">
        <span className="text-sm font-semibold">Paket</span>
        <select value={pkgId} onChange={(e) => setPkgId(e.target.value)} className={field}>
          {PACKAGES.map((p) => (
            <option key={p.id} value={p.id}>{p.name}</option>
          ))}
        </select>
        <span className="mt-1 block text-sm font-medium text-abi-green">
          Harga: {rupiah(pkg.price)}
        </span>
      </label>

      {isRequestPkg ? (
        <div className="rounded-xl border border-yellow-300 bg-yellow-100 p-3.5 text-sm text-stone-800">
          <p className="font-semibold">Paket Request perlu kesepakatan menu & harga.</p>
          <p className="mt-1 text-xs text-stone-700">
            Kamu bisa langsung chat pemilik lewat WhatsApp sebelum transfer, atau tetap kirim form ini untuk dicatat.
          </p>
          <a
            href={WA_LINK}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 inline-block rounded-full bg-abi-green px-3.5 py-1.5 text-xs font-bold text-white hover:bg-green-800"
          >
            Konsultasi via WhatsApp
          </a>
        </div>
      ) : (
        <div className="rounded-xl border border-green-200 bg-green-50 p-3.5 text-sm text-stone-800">
          <p className="font-bold text-abi-green">Rekening Tujuan Transfer</p>
          <ul className="mt-1.5 space-y-1 text-xs">
            {BANK_ACCOUNTS.map((acc) => (
              <li key={acc.bank}>
                <b>{acc.bank}:</b> {acc.number} (a.n. {acc.holder})
              </li>
            ))}
          </ul>
        </div>
      )}

      <label className="block">
        <span className="text-sm font-semibold">Jadwal pengantaran</span>
        <select value={schedule} onChange={(e) => setSchedule(e.target.value)} className={field}>
          {SCHEDULES.map((s) => (
            <option key={s.id} value={s.label}>{s.label}</option>
          ))}
        </select>
      </label>

      <label className="block">
        <span className="text-sm font-semibold">Alamat pengantaran</span>
        <textarea
          required
          rows={2}
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder="Contoh: Jl. Dr. Mansyur No. 12, Medan"
          className={field}
        />
      </label>

      <label className="block">
        <span className="text-sm font-semibold">Preferensi makanan / alergi</span>
        <textarea
          rows={2}
          value={preference}
          onChange={(e) => setPreference(e.target.value)}
          placeholder="Contoh: alergi udang, sambal dipisah, tanpa rantang (pakai plastik)"
          className={field}
        />
      </label>

      <label className="block">
        <span className="text-sm font-semibold">
          Bukti transfer {isRequestPkg && "(opsional untuk Paket Request)"}
        </span>
        <input
          type="file"
          accept="image/*"
          required={!isRequestPkg}
          onChange={(e) => handleFileChange(e.target.files?.[0] || null)}
          className={field}
        />
        {proofPreview && (
          <img
            src={proofPreview}
            alt="Pratinjau bukti transfer"
            className="mt-2 max-h-40 rounded-lg border border-stone-200 object-contain"
          />
        )}
      </label>

      <button
        disabled={submitting}
        className="w-full rounded-full bg-abi-red py-2.5 font-bold text-white hover:bg-red-700 disabled:opacity-50"
      >
        {submitting ? "Mengirim..." : "Kirim Pesanan"}
      </button>
    </form>
  );
}
