import { createContext, useContext, useEffect, useState } from "react";
import { MOCK_SUBSCRIPTIONS, MOCK_PAYMENTS, MOCK_DAYOFF } from "../data/mock";
import { addDays, setStatus, summarize, STATUS_LABEL } from "../lib/subscription";

const CateringContext = createContext(null);
const STORAGE_KEY = "abi_catering_state_v1";

function buildDeliveries(startDate, count = 28) {
  return Array.from({ length: count }, (_, i) => ({
    date: addDays(startDate, i),
    status: "pending",
  }));
}

function makeNotif({ targetRole, customer = null, type, title, message }) {
  return {
    id: Date.now() + Math.floor(Math.random() * 10000),
    targetRole,
    customer,
    type,
    title,
    message,
    read: false,
    createdAt: new Date().toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
    }),
  };
}

const INITIAL_NOTIFICATIONS = [
  makeNotif({
    targetRole: "admin",
    type: "payment",
    title: "Pembayaran Menunggu Verifikasi",
    message: "Sari Dewi & Rizky Aditya mengunggah pesanan baru.",
  }),
  makeNotif({
    targetRole: "customer",
    customer: "Pelanggan Demo",
    type: "delivery",
    title: "Pengantaran Berjalan",
    message: "10 dari 28 pengantaran Paket Pakai Nasi sudah tercatat.",
  }),
];

function getInitialState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      return {
        subscriptions: parsed.subscriptions || MOCK_SUBSCRIPTIONS,
        payments: parsed.payments || MOCK_PAYMENTS,
        dayOffs: parsed.dayOffs || MOCK_DAYOFF.map((d) => ({ ...d, customer: "Pelanggan Demo" })),
        scheduleChanges: parsed.scheduleChanges || [],
        notifications: parsed.notifications || INITIAL_NOTIFICATIONS,
      };
    }
  } catch {
    // Abaikan jika localStorage tidak tersedia
  }
  return {
    subscriptions: MOCK_SUBSCRIPTIONS,
    payments: MOCK_PAYMENTS,
    dayOffs: MOCK_DAYOFF.map((d) => ({ ...d, customer: "Pelanggan Demo" })),
    scheduleChanges: [],
    notifications: INITIAL_NOTIFICATIONS,
  };
}

export function CateringProvider({ children }) {
  const [state, setState] = useState(getInitialState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Abaikan error kuota storage
    }
  }, [state]);

  // 1. Pelanggan membuat pesanan baru
  function createOrder({ customer, pkg, amount, schedule, address, preference, proofUrl }) {
    const name = customer || "Pelanggan Demo";
    const newPayment = {
      id: Date.now(),
      customer: name,
      pkg,
      amount,
      schedule,
      address,
      preference,
      proofUrl: proofUrl || null,
      status: "menunggu",
    };

    const notif = makeNotif({
      targetRole: "admin",
      type: "order",
      title: "Pesanan Baru Masuk",
      message: `${name} memesan ${pkg} (${schedule}).`,
    });

    setState((prev) => ({
      ...prev,
      payments: [newPayment, ...prev.payments],
      notifications: [notif, ...prev.notifications].slice(0, 30),
    }));
  }

  // 2. Admin memverifikasi pembayaran
  function verifyPayment(paymentId, decision) {
    setState((prev) => {
      const target = prev.payments.find((p) => p.id === paymentId);
      const updatedPayments = prev.payments.map((p) =>
        p.id === paymentId ? { ...p, status: decision } : p
      );

      let updatedSubs = prev.subscriptions;
      if (decision === "disetujui" && target) {
        const tomorrow = addDays(new Date().toISOString().slice(0, 10), 1);
        const newSub = {
          id: Date.now(),
          customer: target.customer,
          pkg: target.pkg,
          schedule: target.schedule || "Pagi",
          address: target.address || "-",
          preference: target.preference || "-",
          deliveries: buildDeliveries(tomorrow, 28),
        };
        updatedSubs = [newSub, ...prev.subscriptions];
      }

      const notif = target
        ? makeNotif({
            targetRole: "customer",
            customer: target.customer,
            type: "payment",
            title: decision === "disetujui" ? "Pembayaran Disetujui" : "Pembayaran Ditolak",
            message:
              decision === "disetujui"
                ? `Langganan ${target.pkg} kamu sudah aktif untuk 28 kali pengantaran.`
                : `Pembayaran untuk ${target.pkg} ditolak. Silakan hubungi pemilik via WhatsApp.`,
          })
        : null;

      return {
        ...prev,
        payments: updatedPayments,
        subscriptions: updatedSubs,
        notifications: notif
          ? [notif, ...prev.notifications].slice(0, 30)
          : prev.notifications,
      };
    });
  }

  // 3. Admin mengubah status pengantaran harian
  function updateDeliveryStatus(subId, date, status) {
    setState((prev) => {
      let targetSub = null;
      let justCompleted = false;

      const updatedSubs = prev.subscriptions.map((sub) => {
        if (sub.id !== subId) return sub;
        const wasDone = summarize(sub.deliveries).done;
        const nextDeliveries = setStatus(sub.deliveries, date, status);
        const isDone = summarize(nextDeliveries).done;
        targetSub = sub;
        justCompleted = !wasDone && isDone;
        return { ...sub, deliveries: nextDeliveries };
      });

      const newNotifs = [];
      if (targetSub) {
        newNotifs.push(
          makeNotif({
            targetRole: "customer",
            customer: targetSub.customer,
            type: "delivery",
            title: `Update Pengantaran (${date})`,
            message: `Status pengantaran tanggal ${date}: ${STATUS_LABEL[status]}.` +
              (status === "holiday" || status === "failed"
                ? " Hari pengganti otomatis ditambahkan."
                : ""),
          })
        );

        if (justCompleted) {
          newNotifs.push(
            makeNotif({
              targetRole: "customer",
              customer: targetSub.customer,
              type: "completed",
              title: "Paket Selesai (28/28)",
              message: `Selamat! Seluruh 28 pengantaran ${targetSub.pkg} telah selesai.`,
            }),
            makeNotif({
              targetRole: "admin",
              type: "completed",
              title: "Paket Pelanggan Selesai",
              message: `Langganan ${targetSub.customer} (${targetSub.pkg}) telah mencapai 28/28 pengantaran.`,
            })
          );
        }
      }

      return {
        ...prev,
        subscriptions: updatedSubs,
        notifications: [...newNotifs, ...prev.notifications].slice(0, 30),
      };
    });
  }

  // 4. Pelanggan mengajukan hari libur
  function requestDayOff({ customer, date, reason }) {
    const name = customer || "Pelanggan Demo";
    const item = {
      id: Date.now(),
      customer: name,
      date,
      reason,
      status: "menunggu",
    };
    const notif = makeNotif({
      targetRole: "admin",
      type: "dayoff",
      title: "Pengajuan Libur Baru",
      message: `${name} mengajukan libur pada ${date}${reason ? ` (${reason})` : ""}.`,
    });

    setState((prev) => ({
      ...prev,
      dayOffs: [item, ...prev.dayOffs],
      notifications: [notif, ...prev.notifications].slice(0, 30),
    }));
  }

  // 5. Admin menyetujui / menolak libur -> otomatis ubah kalender & tambah 1 hari pengganti
  function resolveDayOff(dayOffId, decision) {
    setState((prev) => {
      const target = prev.dayOffs.find((d) => d.id === dayOffId);
      const updatedDayOffs = prev.dayOffs.map((d) =>
        d.id === dayOffId ? { ...d, status: decision } : d
      );

      let updatedSubs = prev.subscriptions;
      if (decision === "disetujui" && target) {
        updatedSubs = prev.subscriptions.map((sub) => {
          if (sub.customer !== target.customer) return sub;
          const hasDate = sub.deliveries.some((d) => d.date === target.date);
          if (!hasDate) return sub;
          return {
            ...sub,
            deliveries: setStatus(sub.deliveries, target.date, "holiday"),
          };
        });
      }

      const notif = target
        ? makeNotif({
            targetRole: "customer",
            customer: target.customer,
            type: "dayoff",
            title: decision === "disetujui" ? "Pengajuan Libur Disetujui" : "Pengajuan Libur Ditolak",
            message:
              decision === "disetujui"
                ? `Libur tanggal ${target.date} disetujui. Hari pengganti otomatis dijadwalkan di akhir periode.`
                : `Pengajuan libur tanggal ${target.date} tidak dapat disetujui.`,
          })
        : null;

      return {
        ...prev,
        dayOffs: updatedDayOffs,
        subscriptions: updatedSubs,
        notifications: notif
          ? [notif, ...prev.notifications].slice(0, 30)
          : prev.notifications,
      };
    });
  }

  // 6. Admin mencatat libur pemilik / kendala operasional untuk semua langganan aktif pada tanggal tertentu
  function applyOwnerHoliday(date, reason = "Libur dari pemilik") {
    if (!date) return 0;
    let affectedCount = 0;

    setState((prev) => {
      const affectedCustomers = new Set();
      const updatedSubs = prev.subscriptions.map((sub) => {
        const entry = sub.deliveries.find((d) => d.date === date);
        if (!entry || (entry.status !== "pending" && entry.status !== "replacement")) {
          return sub;
        }
        affectedCount += 1;
        affectedCustomers.add(sub.customer);
        return {
          ...sub,
          deliveries: setStatus(sub.deliveries, date, "holiday"),
        };
      });

      const newNotifs = Array.from(affectedCustomers).map((cust) =>
        makeNotif({
          targetRole: "customer",
          customer: cust,
          type: "dayoff",
          title: `Libur Pemilik (${date})`,
          message: `${reason}. Jatahmu tidak berkurang dan hari pengganti sudah ditambahkan.`,
        })
      );

      return {
        ...prev,
        subscriptions: updatedSubs,
        notifications: [...newNotifs, ...prev.notifications].slice(0, 30),
      };
    });

    return affectedCount;
  }

  // 7. Pelanggan mengajukan perubahan jadwal (Pagi / Siang / Sore)
  function requestScheduleChange({ subId, customer, fromSchedule, toSchedule, reason }) {
    const name = customer || "Pelanggan Demo";
    const item = {
      id: Date.now(),
      subId,
      customer: name,
      fromSchedule,
      toSchedule,
      reason,
      status: "menunggu",
    };

    const notif = makeNotif({
      targetRole: "admin",
      type: "schedule",
      title: "Pengajuan Perubahan Jadwal",
      message: `${name} ingin mengubah jadwal dari ${fromSchedule} ke ${toSchedule}.`,
    });

    setState((prev) => ({
      ...prev,
      scheduleChanges: [item, ...prev.scheduleChanges],
      notifications: [notif, ...prev.notifications].slice(0, 30),
    }));
  }

  // 8. Admin menyetujui / menolak perubahan jadwal
  function resolveScheduleChange(changeId, decision) {
    setState((prev) => {
      const target = prev.scheduleChanges.find((c) => c.id === changeId);
      const updatedChanges = prev.scheduleChanges.map((c) =>
        c.id === changeId ? { ...c, status: decision } : c
      );

      let updatedSubs = prev.subscriptions;
      if (decision === "disetujui" && target) {
        updatedSubs = prev.subscriptions.map((sub) =>
          sub.id === target.subId || sub.customer === target.customer
            ? { ...sub, schedule: target.toSchedule }
            : sub
        );
      }

      const notif = target
        ? makeNotif({
            targetRole: "customer",
            customer: target.customer,
            type: "schedule",
            title:
              decision === "disetujui"
                ? "Perubahan Jadwal Disetujui"
                : "Perubahan Jadwal Ditolak",
            message:
              decision === "disetujui"
                ? `Jadwal pengantaranmu resmi diubah menjadi ${target.toSchedule}.`
                : `Permintaan ubah jadwal ke ${target.toSchedule} ditolak oleh pemilik.`,
          })
        : null;

      return {
        ...prev,
        scheduleChanges: updatedChanges,
        subscriptions: updatedSubs,
        notifications: notif
          ? [notif, ...prev.notifications].slice(0, 30)
          : prev.notifications,
      };
    });
  }

  function markNotificationRead(id) {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.id === id ? { ...n, read: true } : n
      ),
    }));
  }

  function markAllNotificationsRead(role, customerName) {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => {
        const matchRole = n.targetRole === role;
        const matchCustomer = role === "admin" || n.customer === customerName;
        return matchRole && matchCustomer ? { ...n, read: true } : n;
      }),
    }));
  }

  // Reset data ke kondisi awal mock (berguna saat presentasi/demo)
  function resetDemoData() {
    localStorage.removeItem(STORAGE_KEY);
    setState({
      subscriptions: MOCK_SUBSCRIPTIONS,
      payments: MOCK_PAYMENTS,
      dayOffs: MOCK_DAYOFF.map((d) => ({ ...d, customer: "Pelanggan Demo" })),
      scheduleChanges: [],
      notifications: INITIAL_NOTIFICATIONS,
    });
  }

  return (
    <CateringContext.Provider
      value={{
        ...state,
        createOrder,
        verifyPayment,
        updateDeliveryStatus,
        requestDayOff,
        resolveDayOff,
        applyOwnerHoliday,
        requestScheduleChange,
        resolveScheduleChange,
        markNotificationRead,
        markAllNotificationsRead,
        resetDemoData,
      }}
    >
      {children}
    </CateringContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export const useCatering = () => useContext(CateringContext);
