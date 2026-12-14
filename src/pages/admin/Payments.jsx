import { useEffect, useState, useCallback } from "react";
import { rupiah } from "../../data/packages";
import { fetchPayments, verifyPayment, getProofUrl } from "../../lib/orders";

const PAGE_SIZE = 20;

export default function Payments() {
  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);
  const [loadingProofId, setLoadingProofId] = useState(null);
  const [error, setError] = useState("");
  const [previewUrl, setPreviewUrl] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const result = await fetchPayments(page, PAGE_SIZE);
      setRows(result.rows || []);
      setTotal(result.total);
    } catch (err) {
      setError(err.message || "Gagal memuat data pembayaran.");
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleViewProof(payment) {
    if (!payment.proof_url) return;
    setLoadingProofId(payment.id);
    setError("");
    try {
      const signedUrl = await getProofUrl(payment.proof_url);
      setPreviewUrl(signedUrl);
    } catch (err) {
      setError("Gagal memuat bukti transfer: " + (err.message || "Unknown error"));
    } finally {
      setLoadingProofId(null);
    }
  }

  async function handleDecision(id, decision) {
    setProcessingId(id);
    setError("");
    try {
      await verifyPayment(id, decision);
      await loadData();
    } catch (err) {
      setError(err.message || "Gagal memverifikasi pembayaran.");
    } finally {
      setProcessingId(null);
    }
  }

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-extrabold">Verifikasi Pembayaran</h1>
        <span className="text-xs font-medium text-stone-500">
          Total: {total} pesanan
        </span>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="rounded-xl border border-stone-200 bg-white p-6 text-center text-sm text-stone-500">
          Memuat daftar pembayaran...
        </div>
      ) : rows.length === 0 ? (
        <div className="rounded-xl border border-stone-200 bg-white p-6 text-center text-sm text-stone-500">
          Belum ada data pembayaran masuk.
        </div>
      ) : (
        rows.map((p) => (
          <div
            key={p.id}
            className="flex flex-wrap items-center gap-3 rounded-xl border border-stone-200 bg-white p-4"
          >
            <div className="mr-auto space-y-1">
              <p className="font-bold">{p.profiles?.name || "Pelanggan"}</p>
              <p className="text-sm text-stone-700">
                {p.pkg_name} • <b>{rupiah(p.amount)}</b>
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
              {p.proof_url && (
                <button
                  type="button"
                  disabled={loadingProofId === p.id}
                  onClick={() => handleViewProof(p)}
                  className="mt-1 inline-block text-xs font-semibold text-abi-green underline disabled:opacity-50"
                >
                  {loadingProofId === p.id ? "Membuka foto..." : "Lihat bukti transfer"}
                </button>
              )}
            </div>

            {p.status === "menunggu" ? (
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={processingId === p.id}
                  onClick={() => handleDecision(p.id, "disetujui")}
                  className="rounded-full bg-abi-green px-4 py-1.5 text-sm font-bold text-white hover:bg-green-800 disabled:opacity-50"
                >
                  {processingId === p.id ? "Memproses..." : "Setujui"}
                </button>
                <button
                  type="button"
                  disabled={processingId === p.id}
                  onClick={() => handleDecision(p.id, "ditolak")}
                  className="rounded-full bg-abi-red px-4 py-1.5 text-sm font-bold text-white hover:bg-red-700 disabled:opacity-50"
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
        ))
      )}

      {/* Pagination */}
      {total > PAGE_SIZE && (
        <div className="flex items-center justify-between pt-2">
          <button
            type="button"
            disabled={page === 0 || loading}
            onClick={() => setPage((prev) => Math.max(0, prev - 1))}
            className="rounded-lg border border-stone-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-100 disabled:opacity-40"
          >
            Sebelumnya
          </button>
          <span className="text-xs text-stone-600">
            Halaman {page + 1} dari {totalPages}
          </span>
          <button
            type="button"
            disabled={(page + 1) * PAGE_SIZE >= total || loading}
            onClick={() => setPage((prev) => prev + 1)}
            className="rounded-lg border border-stone-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-100 disabled:opacity-40"
          >
            Berikutnya
          </button>
        </div>
      )}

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