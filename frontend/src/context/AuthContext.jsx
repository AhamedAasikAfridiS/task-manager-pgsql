import { createContext, useCallback, useEffect, useMemo, useState } from "react";

import { getCurrentUser, loginUser, registerUser } from "../api/auth";

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const clearSession = useCallback(() => {
    localStorage.removeItem("accessToken");
    setUser(null);
  }, []);

  useEffect(() => {
    async function hydrateSession() {
      const token = localStorage.getItem("accessToken");
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const currentUser = await getCurrentUser();
        setUser(currentUser);
      } catch {
        clearSession();
      } finally {
        setLoading(false);
      }
    }

    hydrateSession();
  }, [clearSession]);

  const startSession = useCallback((tokenResponse) => {
    localStorage.setItem("accessToken", tokenResponse.access_token);
    setUser(tokenResponse.user);
  }, []);

  const login = useCallback(
    async (credentials) => {
      const tokenResponse = await loginUser(credentials);
      startSession(tokenResponse);
    },
    [startSession]
  );

  const register = useCallback(
    async (payload) => {
      const tokenResponse = await registerUser(payload);
      startSession(tokenResponse);
    },
    [startSession]
  );

  const value = useMemo(
    () => ({
      user,
      loading,
      isAuthenticated: Boolean(user),
      login,
      register,
      logout: clearSession
    }),
    [clearSession, loading, login, register, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
