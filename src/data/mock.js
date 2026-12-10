import { addDays } from "../lib/subscription";

function makeDeliveries(start, count) {
  return Array.from({ length: count }, (_, i) => ({
    date: addDays(start, i),
    status: "pending",
  }));
}

// Contoh: 10 hari pertama sudah terkirim
const base = makeDeliveries("2026-11-30", 28).map((d, i) => ({
  ...d,
  status: i < 10 ? "delivered" : "pending",
}));

export const MOCK_SUBSCRIPTIONS = [
  { id: 1, customer: "Pelanggan Demo", pkg: "Paket Pakai Nasi", schedule: "Pagi", deliveries: base },
  {
    id: 2,
    customer: "Budi Santoso",
    pkg: "Paket Tanpa Nasi",
    schedule: "Sore",
    deliveries: makeDeliveries("2026-12-05", 28),
  },
];

export const MOCK_PAYMENTS = [
  { id: 101, customer: "Sari Dewi", pkg: "Paket Pakai Nasi", amount: 550000, status: "menunggu" },
  { id: 102, customer: "Rizky Aditya", pkg: "Paket Tanpa Nasi", amount: 400000, status: "menunggu" },
];

export const MOCK_DAYOFF = [
  { id: 1, date: "2026-12-15", reason: "Keluar kota", status: "menunggu" },
];