import { createContext, useEffect, useState } from "react";
import api, { attachToken } from "../utils/axios";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [accessToken, setAccessToken] = useState(
    () => localStorage.getItem("accessToken") || null
  );
  const [user, setUser] = useState(
    () => JSON.parse(localStorage.getItem("user")) || null
  );

  // Attach token whenever it changes
  useEffect(() => {
    attachToken(accessToken);
  }, [accessToken]);

  const login = async (email, password) => {
    const res = await api.post("/auth/user/login", { email, password });

    setAccessToken(res.data.accessToken);
    setUser(res.data.user);

    // persist
    localStorage.setItem("accessToken", res.data.accessToken);
    localStorage.setItem("user", JSON.stringify(res.data.user));
  };

  const register = async (formData) => {
    const res = await api.post("/auth/user/register", formData);
    return res.data;
  };

  const logout = () => {
    setAccessToken(null);
    setUser(null);
    localStorage.removeItem("accessToken");
    localStorage.removeItem("user");
  };

  const refresh = async () => {
    try {
      const res = await api.post("/auth/user/register");
      setAccessToken(res.data.accessToken);
      localStorage.setItem("accessToken", res.data.accessToken);
    } catch (err) {
      console.log("Refresh failed", err);
      logout();
    }
  };

  return (
    <AuthContext.Provider
      value={{ user, accessToken, login, logout, register, refresh }}
    >
      {children}
    </AuthContext.Provider>
  );
};
