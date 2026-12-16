// Mengubah baris database Supabase (snake_case) ke bentuk yang dipakai komponen React.
// Bentuk keluaran sengaja dibuat sama dengan data mock lama supaya halaman tidak perlu diubah banyak.

const byDate = (a, b) => a.date.localeCompare(b.date);

export function mapSubscription(r) {
  return {
    id: r.id,
    userId: r.user_id,
    customer: r.profiles?.name || "Pelanggan",
    pkg: r.pkg_name,
    schedule: r.schedule,
    address: r.address,
    preference: r.preference,
    status: r.status,
    deliveries: (r.deliveries || [])
      .map((d) => ({ id: d.id, date: d.delivery_date, status: d.status }))
      .sort(byDate),
  };
}

export function mapDayOff(r) {
  return {
    id: r.id,
    subId: r.subscription_id,
    userId: r.user_id,
    customer: r.profiles?.name || "Pelanggan",
    date: r.date,
    reason: r.reason,
    status: r.status,
  };
}

export function mapScheduleChange(r) {
  return {
    id: r.id,
    subId: r.subscription_id,
    userId: r.user_id,
    customer: r.profiles?.name || "Pelanggan",
    fromSchedule: r.from_schedule,
    toSchedule: r.to_schedule,
    reason: r.reason,
    status: r.status,
  };
}

export function mapNotification(n) {
  return {
    id: n.id,
    targetRole: n.target_role,
    userId: n.user_id,
    type: n.type,
    title: n.title,
    message: n.message,
    read: n.is_read,
    createdAt: new Date(n.created_at).toLocaleString("id-ID", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    }),
  };
}