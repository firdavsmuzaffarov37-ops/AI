import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { supabase, checkSupabaseConnection } from "../services/supabase";

const AUTH_STORAGE_KEY = "@orbyte_ai_auth_v2";

const DEFAULT_USER = {
  id: "user_firdavs",
  fullName: "Firdavs",
  email: "firdavs@orbyte.ai",
  username: "firdavs",
  role: "ORBYTE Architect",
  bio: "Sun'iy intellekt va innovatsion texnologiyalar bilan ishlovchi foydalanuvchi.",
  plan: "Orbyte Pro",
  rememberMe: true,
  joinedAt: "A'zo: 2025",
};

const INITIAL_ACCOUNTS = [
  {
    ...DEFAULT_USER,
    password: "password123",
  },
  {
    id: "user_ali",
    fullName: "Ali",
    email: "ali@orbyte.ai",
    username: "ali",
    role: "ORBYTE Tadqiqotchi",
    bio: "Sun'iy intellekt bo'yicha tahlillar va yangi loyihalar yaratuvchisi.",
    plan: "Orbyte Pro",
    rememberMe: true,
    joinedAt: "A'zo: 2025",
    password: "password123",
  },
];

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [accounts, setAccounts] = useState(INITIAL_ACCOUNTS);

  useEffect(() => {
    AsyncStorage.getItem(AUTH_STORAGE_KEY)
      .then((raw) => {
        if (!raw) return;
        const parsed = JSON.parse(raw);
        if (parsed.accounts?.length) setAccounts(parsed.accounts);
        if (parsed.user && parsed.isAuthenticated && parsed.user?.rememberMe) {
          setUser(parsed.user);
          setIsAuthenticated(true);
        } else {
          setUser(null);
          setIsAuthenticated(false);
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
    const raw = (email || "").trim();
    if (!raw) {
      return { ok: false, error: "Iltimos, email yoki ismingizni kiriting." };
    }
    const normalized = raw.toLowerCase();

    // Check existing account by email, username, or full name
    const existing = accounts.find(
      (a) =>
        a.email?.toLowerCase() === normalized ||
        a.username?.toLowerCase() === normalized ||
        a.fullName?.toLowerCase() === normalized ||
        (a.id && a.id.toLowerCase() === `user_${normalized.replace(/[^a-z0-9]/g, "_")}`)
    );

    if (existing && password && existing.password && existing.password !== password) {
      return { ok: false, error: "Parol noto'g'ri. Qaytadan urinib ko'ring." };
    }

    const cleanUsername = raw.includes("@") ? raw.split("@")[0] : raw;
    const cleanDisplayName =
      existing?.fullName ||
      (raw.includes("@")
        ? cleanUsername.replace(/[._-]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())
        : raw.charAt(0).toUpperCase() + raw.slice(1));

    const safeId = existing?.id || `user_${cleanUsername.toLowerCase().replace(/[^a-z0-9]/g, "_")}`;

    const signedInUser = existing
      ? { ...existing, rememberMe }
      : {
          id: safeId,
          fullName: cleanDisplayName,
          email: raw.includes("@") ? normalized : `${normalized}@orbyte.ai`,
          username: cleanUsername.toLowerCase(),
          role: "ORBYTE Foydalanuvchisi",
          bio: "ORBYTE AI foydalanuvchisi.",
          plan: "Orbyte Pro",
          rememberMe,
          joinedAt: "Yangi a'zo",
        };

    const nextAccounts = existing
      ? accounts.map((a) => (a.id === signedInUser.id ? { ...signedInUser, password: password || a.password } : a))
      : [...accounts, { ...signedInUser, password: password || "password123" }];

    setAccounts(nextAccounts);
    setUser(signedInUser);
    setIsAuthenticated(true);
    persist(signedInUser, true, nextAccounts);

    // Asynchronously authenticate with Supabase Cloud
    supabase.auth
      .signInWithPassword({
        email: signedInUser.email,
        password: password || "password123",
      })
      .catch(() => {});

    return { ok: true, user: signedInUser };
  };

  const register = ({ fullName, email, password, confirmPassword }) => {
    const cleanName = (fullName || "").trim();
    const rawInput = (email || "").trim();
    const normalized = rawInput.toLowerCase();

    if (cleanName.length < 2) {
      return { ok: false, error: "Iltimos, ismingizni kiriting." };
    }
    if (!rawInput) {
      return { ok: false, error: "Iltimos, email yoki foydalanuvchi nomini kiriting." };
    }
    if (password && confirmPassword && password !== confirmPassword) {
      return { ok: false, error: "Parollar mos kelmadi." };
    }

    const cleanUsername = rawInput.includes("@") ? rawInput.split("@")[0] : rawInput;
    const safeId = `user_${cleanUsername.toLowerCase().replace(/[^a-z0-9]/g, "_")}`;

    const newUser = {
      id: safeId,
      fullName: cleanName,
      email: rawInput.includes("@") ? normalized : `${normalized}@orbyte.ai`,
      username: cleanUsername.toLowerCase(),
      role: "ORBYTE A'zosi",
      bio: "ORBYTE AI yangi foydalanuvchisi.",
      plan: "Orbyte Pro",
      rememberMe: true,
      joinedAt: "Bugun ro'yxatdan o'tdi",
    };

    const nextAccounts = [...accounts.filter((a) => a.id !== safeId), { ...newUser, password: password || "password123" }];
    setAccounts(nextAccounts);
    setUser(newUser);
    setIsAuthenticated(true);
    persist(newUser, true, nextAccounts);

    // Asynchronously create Supabase Cloud user
    supabase.auth
      .signUp({
        email: newUser.email,
        password: password || "password123",
        options: {
          data: {
            full_name: cleanName,
            username: cleanUsername,
          },
        },
      })
      .catch(() => {});

    return { ok: true, user: newUser };
  };

  const logout = () => {
    setIsAuthenticated(false);
    setUser(null);
    persist(null, false, accounts);
    supabase.auth.signOut().catch(() => {});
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
      supabase,
      checkSupabaseConnection,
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

