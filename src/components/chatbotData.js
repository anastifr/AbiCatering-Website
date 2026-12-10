// chatbotData.js
// Basis pengetahuan dan logika pencocokan kata kunci untuk ABI Assistant.
// Untuk mengubah jawaban atau menambah topik, cukup edit array INTENTS di bawah.

import { WEEKLY_MENU, BANK_ACCOUNTS } from "../data/packages";

export const WA_LINK = "https://wa.me/6285830178387";
export const WA_ACTION = { label: "Chat pemilik di WhatsApp", href: WA_LINK };

export const MENU_CHIPS = ["Paket", "Menu", "Jadwal", "Pembayaran", "Libur", "Alergi"];

export const GREETING = {
  text: "Halo! Ada yang ingin kamu ketahui tentang ABI Catering?",
  chips: MENU_CHIPS,
};

const FALLBACK = {
  text:
    "Maaf, aku belum paham pertanyaan itu. Coba pilih salah satu topik di bawah, " +
    "atau tanyakan langsung ke pemilik.",
  chips: MENU_CHIPS,
  action: WA_ACTION,
};

// Urutan penting: kalau skor sama, intent yang lebih atas yang dipilih.
const INTENTS = [
  {
    id: "sapaan",
    keywords: ["halo", "hallo", "hai", "hi", "selamat pagi", "selamat siang", "selamat sore", "selamat malam", "assalamualaikum"],
    reply: GREETING,
  },
  {
    id: "terima-kasih",
    keywords: ["terima kasih", "makasih", "thanks", "thx", "trims"],
    reply: {
      text: "Sama-sama! Kalau masih ada yang ingin ditanyakan, aku siap membantu.",
      chips: MENU_CHIPS,
    },
  },
  {
    id: "request",
    keywords: ["request", "custom", "khusus", "acara", "nasi kotak", "snack box", "rantangan harian"],
    reply: {
      text:
        "Paket request disesuaikan dengan kebutuhanmu, jadi harganya dibicarakan langsung dengan pemilik. " +
        "ABI Catering juga menyediakan nasi kotak, snack box, dan catering acara.",
      chips: ["Paket", "Harga"],
      action: WA_ACTION,
    },
  },
  {
    id: "harga",
    keywords: ["harga", "biaya", "tarif", "berapa", "murah"],
    reply: {
      text:
        "Paket pakai nasi Rp550.000 dan paket tanpa nasi Rp400.000. " +
        "Keduanya berisi 28 kali pengantaran, dan satu kali pengantaran berisi dua porsi makanan. " +
        "Menurut brosur, harga sudah termasuk menu bergizi dan porsi pas.",
      chips: ["Menu", "Pembayaran", "Cara pesan"],
    },
  },
  {
    id: "jatah",
    keywords: ["28", "jatah", "berapa kali", "sisa", "selesai", "habis", "masa aktif"],
    reply: {
      text:
        "Setiap paket selesai setelah 28 pengantaran berhasil. " +
        "Libur pelanggan, libur pemilik, dan pengantaran yang gagal tidak mengurangi jatah. " +
        "Sisa jatah bisa kamu lihat di kalender pada akunmu.",
      chips: ["Libur", "Jadwal"],
    },
  },
  {
    id: "menu",
    keywords: ["menu", "lauk", "makan apa", "ayam", "masakan", "senin", "selasa", "rabu", "kamis", "jumat", "sabtu", "minggu"],
    reply: {
      text:
        "Menu ayam setiap hari, semuanya dengan lalapan dan sambal:\n" +
        WEEKLY_MENU.map((m) => `• ${m.day}: ${m.menu}`).join("\n"),
      chips: ["Menu hari ini", "Alergi", "Jadwal"],
    },
  },
  {
    id: "ubah-jadwal",
    keywords: ["ubah jadwal", "ganti jadwal", "pindah jadwal", "perubahan jadwal"],
    reply: {
      text:
        "Kamu bisa mengajukan perubahan jadwal (Pagi/Siang/Sore) langsung dari menu Langganan Saya di dashboard akunmu. " +
        "Pemilik akan menyetujui permintaan tersebut dan kamu akan mendapat notifikasi.",
      chips: ["Jadwal", "Notifikasi"],
    },
  },
  {
    id: "jadwal",
    keywords: ["jadwal", "jam", "antar", "kirim", "pagi", "siang", "sore", "kapan", "waktu"],
    reply: {
      text:
        "Pengantaran dimulai pukul 05.30 untuk pagi, 11.00 untuk siang, dan 17.00 untuk sore. " +
        "Kamu bisa memilih jadwal saat memesan paket, atau mengajukan ubah jadwal di dashboard.",
      chips: ["Ubah jadwal", "Cara pesan", "Rantang"],
    },
  },
  {
    id: "rekening",
    keywords: ["rekening", "no rek", "norek", "bank", "dana", "transfer ke mana"],
    reply: {
      text:
        "Pembayaran dapat ditransfer ke rekening berikut:\n" +
        BANK_ACCOUNTS.map((a) => `• ${a.bank}: ${a.number} (a.n. ${a.holder})`).join("\n") +
        "\nSetelah transfer, unggah bukti pembayaran di halaman Pesan.",
      chips: ["Pembayaran", "Cara pesan"],
    },
  },
  {
    id: "pembayaran",
    keywords: ["pembayaran", "bayar", "transfer", "bukti", "lunas"],
    reply: {
      text:
        "Pembayaran lewat transfer. Setelah transfer, unggah bukti pembayaran di website. " +
        "Pemilik akan memverifikasinya, lalu langgananmu aktif.",
      chips: ["Rekening", "Cara pesan", "Harga"],
    },
  },
  {
    id: "cara-pesan",
    keywords: ["cara pesan", "pesan", "mesan", "order", "daftar", "langganan", "perpanjang", "beli", "mulai"],
    reply: {
      text:
        "Cara memesan:\n" +
        "1. Pilih paket\n" +
        "2. Isi pesanan, termasuk jadwal dan preferensi makanan\n" +
        "3. Transfer dan unggah bukti pembayaran\n" +
        "4. Tunggu verifikasi pemilik\n" +
        "5. Langganan aktif, dan kamu bisa memantau kalendernya",
      chips: ["Harga", "Rekening", "Alergi"],
    },
  },
  {
    id: "libur",
    keywords: ["libur", "izin", "cuti", "skip", "tidak di rumah", "ganti", "pengganti", "tunda"],
    reply: {
      text:
        "Ajukan libur lewat kalender di akunmu, lalu pemilik akan mengonfirmasinya. " +
        "Libur yang sudah dikonfirmasi tidak dihitung dan tidak mengurangi jatah 28 kali. " +
        "Hari penggantinya dijadwalkan pada hari berikutnya, menyesuaikan jadwal reguler.",
      chips: ["Jatah 28 kali", "Jadwal"],
    },
  },
  {
    id: "alergi",
    keywords: ["alergi", "pantangan", "tidak makan", "tidak suka", "pedas", "preferensi", "tanpa sambal"],
    reply: {
      text:
        "Sampaikan alergi atau pantanganmu di kolom preferensi makanan saat memesan. " +
        "Untuk kondisi yang butuh penanganan khusus, sebaiknya bicarakan langsung dengan pemilik sebelum berlangganan.",
      chips: ["Cara pesan", "Menu"],
      action: WA_ACTION,
    },
  },
  {
    id: "rantang",
    keywords: ["rantang", "wadah", "plastik", "kotak makan"],
    reply: {
      text:
        "Setiap hari pelanggan diminta mengeluarkan rantang untuk diisi. " +
        "Kalau tidak memakai rantang, ABI Catering menyediakan plastik.",
      chips: ["Jadwal", "Menu"],
    },
  },
  {
    id: "notifikasi",
    keywords: ["notifikasi", "notif", "pemberitahuan", "info terbaru"],
    reply: {
      text:
        "Kamu akan menerima notifikasi di dashboard untuk setiap pembaruan pesanan, pembayaran, " +
        "pengajuan libur, perubahan jadwal, catatan pengantaran, hingga penyelesaian paket 28 hari.",
      chips: ["Jadwal", "Libur"],
    },
  },
  {
    id: "paket",
    keywords: ["paket", "jenis", "pakai nasi", "tanpa nasi", "pilihan"],
    reply: {
      text:
        "Ada tiga pilihan:\n" +
        "• Paket pakai nasi: Rp550.000 per 28 hari\n" +
        "• Paket tanpa nasi: Rp400.000 per 28 hari\n" +
        "• Paket request: disesuaikan, konsultasi dengan pemilik",
      chips: ["Menu", "Jadwal", "Cara pesan"],
    },
  },
  {
    id: "tentang",
    keywords: ["halal", "sehat", "tentang", "profil", "siapa", "abi catering"],
    reply: {
      text:
        "ABI Catering menyediakan catering harian dan berlangganan yang halal, sehat, dan murah. " +
        "Layanannya mencakup rantangan harian, nasi kotak, snack box, dan catering acara.",
      chips: ["Paket", "Menu"],
    },
  },
  {
    id: "kontak",
    keywords: ["kontak", "whatsapp", "wa", "hubungi", "nomor", "telepon", "admin", "pemilik"],
    reply: {
      text: "Kamu bisa menghubungi pemilik ABI Catering langsung lewat WhatsApp di 0858 3017 8387.",
      chips: MENU_CHIPS,
      action: WA_ACTION,
    },
  },
];

function getMenuForOffset(dayOffset = 0) {
  // WEEKLY_MENU index 0 = Senin ... 6 = Minggu. JS getDay(): 0 = Minggu, 1 = Senin ... 6 = Sabtu.
  const jsDay = (new Date().getDay() + dayOffset) % 7;
  const idx = jsDay === 0 ? 6 : jsDay - 1;
  return WEEKLY_MENU[idx];
}

function normalize(input) {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

// Kata kunci pendek (<= 3 huruf) harus cocok sebagai kata utuh, supaya
// "hi" tidak ikut cocok di dalam "hilang". Kata kunci lain dicocokkan sebagai
// potongan teks, jadi "pesan" juga cocok dengan "pemesanan".
function scoreIntent(text, tokens, keywords) {
  let score = 0;
  for (const kw of keywords) {
    const hit = kw.length <= 3 ? tokens.includes(kw) : text.includes(kw);
    if (hit) score += kw.split(" ").length;
  }
  return score;
}

export function getReply(input, context = {}) {
  const text = normalize(input);
  if (!text) return FALLBACK;
  const tokens = text.split(" ");

  // Pertanyaan dinamis menu hari ini / besok
  if (
    (text.includes("menu") || text.includes("makan") || text.includes("lauk")) &&
    (text.includes("hari ini") || text.includes("sekarang") || text.includes("besok"))
  ) {
    const isTomorrow = text.includes("besok");
    const item = getMenuForOffset(isTomorrow ? 1 : 0);
    return {
      text: `Menu ${isTomorrow ? "besok" : "hari ini"} (${item.day}): ${item.menu} (${item.side}).`,
      chips: ["Menu", "Alergi", "Jadwal"],
    };
  }

  // Jika pelanggan sedang login dan bertanya tentang sisa jatah / status langganannya
  const isPersonalQuotaQuery =
    context.user?.role === "customer" &&
    context.subscription &&
    ["sisa", "jatah", "status", "langganan saya", "berapa kali lagi"].some((kw) =>
      text.includes(kw)
    );

  if (isPersonalQuotaQuery) {
    const { pkg, schedule, deliveries } = context.subscription;
    const delivered = deliveries.filter((d) => d.status === "delivered").length;
    const remaining = Math.max(28 - delivered, 0);
    const nextDelivery = deliveries.find(
      (d) => d.status === "pending" || d.status === "replacement"
    );

    return {
      text:
        `Halo ${context.user.name}! Status langganan aktifmu (${pkg} • ${schedule}):\n` +
        `• Sudah terkirim: ${delivered} dari 28 pengantaran\n` +
        `• Sisa jatah: ${remaining} pengantaran\n` +
        (nextDelivery
          ? `• Jadwal kirim berikutnya: ${nextDelivery.date}`
          : "• Semua jatah pengantaran sudah selesai!"),
      chips: ["Libur", "Ubah jadwal", "Menu hari ini"],
    };
  }

  let best = null;
  let bestScore = 0;
  for (const intent of INTENTS) {
    const s = scoreIntent(text, tokens, intent.keywords);
    if (s > bestScore) {
      best = intent;
      bestScore = s;
    }
  }
  return best ? best.reply : FALLBACK;
}
