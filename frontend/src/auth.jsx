import { createContext, useContext, useEffect, useState } from "react";
import { api, getToken, setToken } from "./api";
const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(!!getToken());
  useEffect(() => {
    if (!getToken()) return;
    api("/auth/me").then(setUser).catch(() => setToken(null)).finally(() => setLoading(false));
  }, []);
  const finish = (r) => { setToken(r.token); setUser(r.user); return r.user; };
  const login = async (email, password) => finish(await api("/auth/login", { method: "POST", body: { email, password } }));
  const signup = async (name, email, password) => finish(await api("/auth/signup", { method: "POST", body: { name, email, password } }));
  const logout = async () => { try { await api("/auth/logout", { method: "POST" }); } catch { /* ignore */ } setToken(null); setUser(null); };
  return <Ctx.Provider value={{ user, setUser, loading, login, signup, logout }}>{children}</Ctx.Provider>;
}
