import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ role, children }) {
  const { user, loading } = useAuth();
  if (loading) return <p className="p-8 text-center text-stone-600">Memuat...</p>;
  if (!user || user.role !== role) return <Navigate to="/masuk" replace />;
  return children;
}
