import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { CateringProvider } from "./context/CateringContext";
import ProtectedRoute from "./components/ProtectedRoute";
import PublicLayout from "./components/layout/PublicLayout";
import DashboardLayout from "./components/layout/DashboardLayout";

import Home from "./pages/Home";
import Packages from "./pages/Packages";
import Order from "./pages/Order";
import Login from "./pages/Login";
import NotFound from "./pages/NotFound";
import CustomerDashboard from "./pages/customer/Dashboard";
import DayOff from "./pages/customer/DayOff";
import Payments from "./pages/admin/Payments";
import DeliveryLog from "./pages/admin/DeliveryLog";
import Customers from "./pages/admin/Customers";

const customerLinks = [
  { to: "/app", label: "Beranda", end: true },
  { to: "/app/libur", label: "Ajukan Libur" },
];

const adminLinks = [
  { to: "/admin", label: "Verifikasi Pembayaran", end: true },
  { to: "/admin/pengantaran", label: "Catat Pengantaran" },
  { to: "/admin/pelanggan", label: "Data Pelanggan" },
];

export default function App() {
  return (
    <AuthProvider>
      <CateringProvider>
        <BrowserRouter>
          <Routes>
            {/* Publik (chatbot ada di layout ini) */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<Home />} />
              <Route path="/paket" element={<Packages />} />
              <Route path="/pesan" element={<Order />} />
              <Route path="/masuk" element={<Login />} />
              {/* 404: harus di dalam layout publik supaya navbar tetap tampil */}
              <Route path="*" element={<NotFound />} />
            </Route>

            {/* Pelanggan */}
            <Route
              path="/app"
              element={
                <ProtectedRoute role="customer">
                  <DashboardLayout title="Akun Saya" links={customerLinks} />
                </ProtectedRoute>
              }
            >
              <Route index element={<CustomerDashboard />} />
              <Route path="libur" element={<DayOff />} />
            </Route>

            {/* Admin / pemilik */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute role="admin">
                  <DashboardLayout title="Panel Pemilik" links={adminLinks} />
                </ProtectedRoute>
              }
            >
              <Route index element={<Payments />} />
              <Route path="pengantaran" element={<DeliveryLog />} />
              <Route path="pelanggan" element={<Customers />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </CateringProvider>
    </AuthProvider>
  );
}