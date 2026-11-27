import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

const AUTH_STORAGE_KEY = "@orbyte_ai_auth_v1";

const DEFAULT_USER = {
  id: "user-demo-1",
  fullName: "Alex Morgan",
  email: "alex@orbyte.ai",
  role: "AI Product Architect",
  bio: "Building calm, ambient intelligence and high-craft spatial experiences.",
  plan: "Orbyte Pro",
  rememberMe: true,
  joinedAt: "Member since 2025",
};

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(DEFAULT_USER);
  const [isAuthenticated, setIsAuthenticated] = useState(true);
  const [accounts, setAccounts] = useState([
    {
      ...DEFAULT_USER,
      password: "password123",
    },
  ]);

  useEffect(() => {
    AsyncStorage.getItem(AUTH_STORAGE_KEY)
      .then((raw) => {
        if (!raw) return;
        const parsed = JSON.parse(raw);
        if (parsed.accounts?.length) setAccounts(parsed.accounts);
        if (parsed.user) setUser(parsed.user);
        if (typeof parsed.isAuthenticated === "boolean") {
          setIsAuthenticated(parsed.isAuthenticated);
        }
      })
      .catch(() => {});
  }, []);

  const persist = (nextUser, nextAuth, nextAccounts) => {
    AsyncStorage.setItem(
      AUTH_STORAGE_KEY,
      JSON.stringify({
        user: nextUser,
        isAuthenticated: nextAuth,
        accounts: nextAccounts,
      })
    ).catch(() => {});
  };

  const login = ({ email, password, rememberMe = true }) => {
    const normalized = (email || "").trim().toLowerCase();
    if (!normalized || !normalized.includes("@")) {
      return { ok: false, error: "Please enter a valid email address." };
    }
    if (!password || password.length < 6) {
      return { ok: false, error: "Password must be at least 6 characters." };
    }

    const existing = accounts.find((a) => a.email.toLowerCase() === normalized);
    if (existing && existing.password !== password) {
      return { ok: false, error: "Incorrect password. Try again or reset your password." };
    }

    const signedInUser = existing
      ? { ...existing, rememberMe }
      : {
          id: `user-${Date.now()}`,
          fullName: normalized
            .split("@")[0]
            .replace(/[._-]/g, " ")
            .replace(/\b\w/g, (c) => c.toUpperCase()),
          email: normalized,
          role: "ORBYTE Explorer",
          bio: "Exploring the future of AI-assisted creation and deep research.",
          plan: "Orbyte Pro",
          rememberMe,
          joinedAt: "Joined today",
        };

    const nextAccounts = existing
      ? accounts
      : [...accounts, { ...signedInUser, password }];

    setAccounts(nextAccounts);
    setUser(signedInUser);
    setIsAuthenticated(true);
    persist(signedInUser, true, nextAccounts);
    return { ok: true, user: signedInUser };
  };

  const register = ({ fullName, email, password, confirmPassword }) => {
    const cleanName = (fullName || "").trim();
    const normalized = (email || "").trim().toLowerCase();

    if (cleanName.length < 2) {
      return { ok: false, error: "Please enter your full name." };
    }
    if (!normalized || !normalized.includes("@")) {
      return { ok: false, error: "Please enter a valid email address." };
    }
    if (!password || password.length < 6) {
      return { ok: false, error: "Password must be at least 6 characters." };
    }
    if (password !== confirmPassword) {
      return { ok: false, error: "Passwords do not match." };
    }
    if (accounts.some((a) => a.email.toLowerCase() === normalized)) {
      return { ok: false, error: "An account with this email already exists. Please sign in." };
    }

    const newUser = {
      id: `user-${Date.now()}`,
      fullName: cleanName,
      email: normalized,
      role: "Founding Member",
      bio: "Designing next-generation workflows powered by ORBYTE AI.",
      plan: "Orbyte Pro",
      rememberMe: true,
      joinedAt: "Joined today",
    };

    const nextAccounts = [...accounts, { ...newUser, password }];
    setAccounts(nextAccounts);
    setUser(newUser);
    setIsAuthenticated(true);
    persist(newUser, true, nextAccounts);
    return { ok: true, user: newUser };
  };

  const logout = () => {
    setIsAuthenticated(false);
    persist(user, false, accounts);
  };

  const updateProfile = (updates) => {
    const nextUser = { ...user, ...updates };
    const nextAccounts = accounts.map((a) =>
      a.email.toLowerCase() === user.email.toLowerCase() ? { ...a, ...updates } : a
    );
    setUser(nextUser);
    setAccounts(nextAccounts);
    persist(nextUser, isAuthenticated, nextAccounts);
  };

  const getInitials = (name = user?.fullName || "OR") => {
    const parts = name.trim().split(/\s+/);
    return ((parts[0]?.[0] || "O") + (parts[1]?.[0] || parts[0]?.[1] || "R")).toUpperCase();
  };

  const value = useMemo(
    () => ({
      user,
      isAuthenticated,
      login,
      register,
      logout,
      updateProfile,
      getInitials,
    }),
    [user, isAuthenticated, accounts]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}

