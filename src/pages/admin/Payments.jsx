import { useState } from "react";
import { useCatering } from "../../context/CateringContext";
import { rupiah } from "../../data/packages";

export default function Payments() {
  const { payments, verifyPayment, resetDemoData } = useCatering();
  const [previewUrl, setPreviewUrl] = useState(null);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-extrabold">Verifikasi Pembayaran</h1>
        <button
          type="button"
          onClick={resetDemoData}
          className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-100"
        >
          Reset Data Demo
        </button>
      </div>

      {payments.map((p) => (
        <div
          key={p.id}
          className="flex flex-wrap items-center gap-3 rounded-xl border border-stone-200 bg-white p-4"
        >
          <div className="mr-auto space-y-1">
            <p className="font-bold">{p.customer}</p>
            <p className="text-sm text-stone-700">
              {p.pkg} • <b>{rupiah(p.amount)}</b>
            </p>
            {(p.schedule || p.address) && (
              <p className="text-xs text-stone-500">
                {p.schedule && `Jadwal: ${p.schedule}`}
                {p.schedule && p.address && " • "}
                {p.address && `Alamat: ${p.address}`}
              </p>
            )}
            {p.preference && (
              <p className="text-xs text-amber-800">Catatan: {p.preference}</p>
            )}
            {p.proofUrl && (
              <button
                type="button"
                onClick={() => setPreviewUrl(p.proofUrl)}
                className="mt-1 inline-block text-xs font-semibold text-abi-green underline"
              >
                Lihat bukti transfer
              </button>
            )}
          </div>

          {p.status === "menunggu" ? (
            <div className="flex gap-2">
              <button
                onClick={() => verifyPayment(p.id, "disetujui")}
                className="rounded-full bg-abi-green px-4 py-1.5 text-sm font-bold text-white hover:bg-green-800"
              >
                Setujui
              </button>
              <button
                onClick={() => verifyPayment(p.id, "ditolak")}
                className="rounded-full bg-abi-red px-4 py-1.5 text-sm font-bold text-white hover:bg-red-700"
              >
                Tolak
              </button>
            </div>
          ) : (
            <span
              className={
                "rounded-full px-3 py-1 text-xs font-bold uppercase " +
                (p.status === "disetujui"
                  ? "bg-green-100 text-green-800"
                  : "bg-red-100 text-red-800")
              }
            >
              {p.status}
            </span>
          )}
        </div>
      ))}

      {/* Modal Pratinjau Bukti Transfer */}
      {previewUrl && (
        <div
          onClick={() => setPreviewUrl(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-md space-y-3 rounded-2xl bg-white p-4 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-bold">Bukti Transfer</h2>
              <button
                type="button"
                onClick={() => setPreviewUrl(null)}
                className="rounded-full px-2 py-0.5 text-sm font-bold text-stone-600 hover:bg-stone-100"
              >
                Tutup
              </button>
            </div>
            <img src={previewUrl} alt="Bukti transfer pelanggan" className="max-h-96 w-full rounded-lg object-contain" />
          </div>
        </div>
      )}
    </div>
  );
}