import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Forbidden from "../pages/Forbidden";

export default function ProtectedRoute({ role, children }) {
  const { user, loading } = useAuth();
  if (loading) return <p className="p-8 text-center text-stone-600">Memuat...</p>;
  if (!user) return <Navigate to="/masuk" replace />; // 401
  if (user.role !== role) return <Forbidden />; // 403
  return children;
}