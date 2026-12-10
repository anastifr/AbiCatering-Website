export const PACKAGES = [
  {
    id: "pakai-nasi",
    name: "Paket Pakai Nasi",
    price: 550000,
    note: "28 pengantaran, 2 porsi per pengantaran",
    color: "bg-green-100 text-green-800",
  },
  {
    id: "tanpa-nasi",
    name: "Paket Tanpa Nasi",
    price: 400000,
    note: "28 pengantaran, 2 porsi per pengantaran",
    color: "bg-blue-100 text-blue-800",
  },
  {
    id: "request",
    name: "Paket Request",
    price: null, // konsultasi pemilik
    note: "Menu & harga dibicarakan dengan pemilik",
    color: "bg-yellow-100 text-yellow-800",
  },
];

// Jadwal pengantaran sesuai brosur
export const SCHEDULES = [
  { id: "pagi", label: "Pagi (mulai 05.30)" },
  { id: "siang", label: "Siang (mulai 11.00)" },
  { id: "sore", label: "Sore (mulai 17.00)" },
];

// Menu mingguan sesuai brosur mitra
export const WEEKLY_MENU = [
  { day: "Senin", menu: "Ayam Goreng", side: "Lalapan + Sambal" },
  { day: "Selasa", menu: "Ayam Kecap", side: "Lalapan + Sambal" },
  { day: "Rabu", menu: "Ayam Bumbu Rujak", side: "Lalapan + Sambal" },
  { day: "Kamis", menu: "Ayam Goreng Tepung", side: "Lalapan + Sambal" },
  { day: "Jumat", menu: "Ayam Bakar", side: "Lalapan + Sambal" },
  { day: "Sabtu", menu: "Ayam Pop", side: "Lalapan + Sambal" },
  { day: "Minggu", menu: "Ayam Rica-Rica", side: "Lalapan + Sambal" },
];

// Informasi rekening transfer untuk pembayaran paket
export const BANK_ACCOUNTS = [
  { bank: "BRI", number: "0053-01-012345-50-1", holder: "ABI Catering" },
  { bank: "DANA / E-Wallet", number: "0858-3017-8387", holder: "ABI Catering" },
];

export const rupiah = (n) =>
  n == null ? "Konsultasi pemilik" : "Rp" + n.toLocaleString("id-ID");
