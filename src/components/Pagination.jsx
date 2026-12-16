// Navigasi halaman sederhana. `page` dimulai dari 0.
export default function Pagination({ page, pageSize, total, onChange }) {
  const pages = Math.max(Math.ceil(total / pageSize), 1);
  if (total <= pageSize) return null;

  const btn =
    "rounded-full border border-stone-300 bg-white px-3.5 py-1 text-xs font-bold text-stone-700 hover:bg-stone-50 disabled:opacity-40";

  return (
    <div className="flex items-center justify-center gap-3 pt-2">
      <button type="button" className={btn} disabled={page <= 0} onClick={() => onChange(page - 1)}>
        Sebelumnya
      </button>
      <span className="text-xs text-stone-600">
        Halaman <b>{page + 1}</b> dari <b>{pages}</b> • {total} data
      </span>
      <button
        type="button"
        className={btn}
        disabled={page >= pages - 1}
        onClick={() => onChange(page + 1)}
      >
        Berikutnya
      </button>
    </div>
  );
}