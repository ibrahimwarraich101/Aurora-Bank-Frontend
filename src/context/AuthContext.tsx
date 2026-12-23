import React, { createContext, useContext, useState } from "react";

import { clearSession } from "../services/session";

interface User {
  id: number;
  name: string;
  email: string;
  role: "admin" | "employee" | "guest" | "practice";
  isGuest?: boolean;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (token: string, user: User, remember?: boolean) => void;
  logout: () => void;
  isAdmin: () => boolean;
  isEmployee: () => boolean;
  isGuest: () => boolean;
  isAuthenticated: () => boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

function restoreSession(): { token: string; user: User } | null {
  const storage = sessionStorage.getItem("token") ? sessionStorage : localStorage;
  const token = storage.getItem("token");
  if (!token) return null;
  try {
    const user = JSON.parse(storage.getItem("user") || "null");
    if (user?.id && ["admin", "employee", "guest", "practice"].includes(user.role)) {
      return { token, user };
    }
  } catch {
    // Corrupt session data should lead to sign-in.
  }
  return null;
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [session, setSession] = useState(restoreSession);
  const user = session?.user ?? null;
  const token = session?.token ?? null;

  const login = (newToken: string, newUser: User, remember = localStorage.getItem("token") === newToken) => {
    clearSession();
    const storage = remember && !newUser.isGuest ? localStorage : sessionStorage;
    storage.setItem("token", newToken);
    storage.setItem("user", JSON.stringify(newUser));
    setSession({ token: newToken, user: newUser });
  };

  const logout = () => {
    clearSession();
    setSession(null);
  };

  const isAdmin = () => user?.role === "admin";
  const isEmployee = () => user?.role === "employee";
  const isGuest = () => user?.isGuest === true;
  const isAuthenticated = () => !!token && !!user;

  return (
    <AuthContext.Provider value={{ user, token, login, logout, isAdmin, isEmployee, isGuest, isAuthenticated }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};
