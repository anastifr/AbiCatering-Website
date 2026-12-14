import { supabase } from "./supabase";

const MAX_SIZE = 2 * 1024 * 1024; // 2 MB
const ALLOWED = ["image/jpeg", "image/png", "image/webp"];

// Validasi tipe dan ukuran file bukti transfer
export function validateProof(file) {
  if (!file) return null;
  if (!ALLOWED.includes(file.type)) return "Format harus JPG, PNG, atau WEBP";
  if (file.size > MAX_SIZE) return "Ukuran file maksimal 2 MB";
  return null;
}

// 1. Upload bukti transfer + simpan pesanan + kirim notif ke admin
export async function createOrder({ userId, pkg, amount, schedule, address, preference, proofFile }) {
  let proofPath = null;

  if (proofFile) {
    const ext = proofFile.type === "image/png" ? "png" : proofFile.type === "image/webp" ? "webp" : "jpg";
    proofPath = `${userId}/${Date.now()}.${ext}`;

    const { error: upErr } = await supabase.storage
      .from("payment-proofs")
      .upload(proofPath, proofFile, { contentType: proofFile.type });

    if (upErr) throw new Error("Gagal mengunggah bukti transfer: " + upErr.message);
  }

  const { error } = await supabase.from("orders_payments").insert({
    user_id: userId,
    pkg_name: pkg,
    amount,
    schedule,
    address,
    preference,
    proof_url: proofPath,
  });

  if (error) {
    // Hapus file jika insert ke database gagal (rollback)
    if (proofPath) await supabase.storage.from("payment-proofs").remove([proofPath]);
    throw new Error("Gagal menyimpan pesanan: " + error.message);
  }

  // Kirim notifikasi ke admin
  await supabase.from("notifications").insert({
    target_role: "admin",
    user_id: null,
    type: "order",
    title: "Pesanan Baru Masuk",
    message: `Pesanan baru: ${pkg} (${schedule}).`,
  });
}

// 2. Ambil daftar pembayaran untuk admin (dengan pagination 20 data per halaman)
export async function fetchPayments(page = 0, pageSize = 20) {
  const from = page * pageSize;
  const { data, error, count } = await supabase
    .from("orders_payments")
    .select("*, profiles(name)", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(from, from + pageSize - 1);

  if (error) throw error;
  return { rows: data, total: count ?? 0 };
}

// 3. Panggil RPC verify_payment saat admin klik Setujui / Tolak
export async function verifyPayment(id, decision) {
  const { error } = await supabase.rpc("verify_payment", {
    p_payment_id: id,
    p_decision: decision,
  });
  if (error) throw new Error(error.message);
}

// 4. Buat Signed URL sementara (5 menit) agar admin bisa melihat foto di bucket private
export async function getProofUrl(path) {
  const { data, error } = await supabase.storage
    .from("payment-proofs")
    .createSignedUrl(path, 300);
  if (error) throw error;
  return data.signedUrl;
}