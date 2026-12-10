import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useCatering } from "../context/CateringContext";

export default function NotificationBell() {
  const { user } = useAuth();
  const { notifications, markNotificationRead, markAllNotificationsRead } = useCatering();
  const [open, setOpen] = useState(false);

  if (!user) return null;

  const list = notifications.filter((n) => {
    if (n.targetRole !== user.role) return false;
    if (user.role === "admin") return true;
    return n.customer === user.name;
  });

  const unreadCount = list.filter((n) => !n.read).length;

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Notifikasi"
        className="relative flex items-center gap-1.5 rounded-full border border-stone-300 bg-white px-3 py-1.5 text-xs font-bold text-stone-800 hover:bg-stone-50"
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4 text-abi-red" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
          <path d="M13.73 21a2 2 0 0 1-3.46 0" />
        </svg>
        <span>Notifikasi</span>
        {unreadCount > 0 && (
          <span className="rounded-full bg-abi-red px-1.5 py-0.5 text-[10px] font-extrabold text-white">
            {unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 z-40 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-2xl border border-stone-200 bg-white p-3 shadow-xl">
          <div className="mb-2 flex items-center justify-between border-b border-stone-100 pb-2">
            <h3 className="text-sm font-bold text-stone-900">Notifikasi</h3>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={() => markAllNotificationsRead(user.role, user.name)}
                className="text-xs font-semibold text-abi-green hover:underline"
              >
                Tandai semua dibaca
              </button>
            )}
          </div>

          {list.length === 0 ? (
            <p className="py-4 text-center text-xs text-stone-500">Belum ada notifikasi.</p>
          ) : (
            <ul className="max-h-72 space-y-2 overflow-y-auto pr-1">
              {list.map((n) => (
                <li
                  key={n.id}
                  onClick={() => markNotificationRead(n.id)}
                  className={
                    "cursor-pointer rounded-xl border p-2.5 text-xs transition " +
                    (n.read
                      ? "border-stone-100 bg-stone-50 text-stone-600"
                      : "border-yellow-300 bg-abi-cream text-stone-900")
                  }
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold">{n.title}</span>
                    <span className="text-[10px] text-stone-400">{n.createdAt}</span>
                  </div>
                  <p className="mt-1 leading-relaxed">{n.message}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
