export const TOTAL = 28;

// status: "pending" | "delivered" | "holiday" | "failed" | "replacement"
// Hanya "delivered" yang mengurangi jatah.
export function summarize(deliveries) {
  const delivered = deliveries.filter((d) => d.status === "delivered").length;
  const replacements = deliveries.filter((d) => d.status === "replacement").length;
  const holidays = deliveries.filter((d) => d.status === "holiday").length;
  return {
    delivered,
    replacements,
    holidays,
    remaining: Math.max(TOTAL - delivered, 0),
    percent: Math.round((Math.min(delivered, TOTAL) / TOTAL) * 100),
    done: delivered >= TOTAL,
  };
}

export function addDays(iso, n) {
  const d = new Date(iso + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

// Ubah status satu hari secara konsisten.
// Libur pelanggan, libur pemilik, dan pengantaran gagal tidak mengurangi jatah:
// setiap perubahan dari status normal ke holiday/failed menambah 1 hari pengganti,
// dan jika dikembalikan ke pending/delivered, 1 hari pengganti terakhir dihapus.
export function setStatus(deliveries, date, status) {
  const target = deliveries.find((d) => d.date === date);
  if (!target || target.status === status) return deliveries;

  const wasNonCounting = target.status === "holiday" || target.status === "failed";
  const isNonCounting = status === "holiday" || status === "failed";

  const next = deliveries.map((d) => (d.date === date ? { ...d, status } : d));

  if (!wasNonCounting && isNonCounting) {
    const last = next[next.length - 1].date;
    next.push({ date: addDays(last, 1), status: "replacement" });
  } else if (wasNonCounting && !isNonCounting) {
    for (let i = next.length - 1; i >= 0; i--) {
      if (next[i].status === "replacement") {
        next.splice(i, 1);
        break;
      }
    }
  }
  return next;
}

export const STATUS_STYLE = {
  delivered: "bg-green-600 text-white",
  pending: "bg-white text-stone-700 border border-stone-300",
  holiday: "bg-yellow-300 text-stone-900",
  failed: "bg-red-500 text-white",
  replacement: "bg-blue-100 text-blue-800 border border-blue-300",
};

export const STATUS_LABEL = {
  delivered: "Terkirim",
  pending: "Terjadwal",
  holiday: "Libur",
  failed: "Gagal",
  replacement: "Pengganti",
};
