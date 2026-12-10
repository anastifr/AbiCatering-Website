import { createContext, useContext, useState } from "react";

const AuthContext = createContext(null);

// Login masih dummy. Nanti ganti dengan request ke backend (Express + JWT).
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null); // { name, role: "customer" | "admin" }

  const login = (role) =>
    setUser(
      role === "admin"
        ? { name: "Pemilik ABI", role: "admin" }
        : { name: "Pelanggan Demo", role: "customer" }
    );
  const logout = () => setUser(null);

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);