import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

const THEME_STORAGE_KEY = "@orbyte_ai_theme_mode";

export const DARK_THEME = {
  mode: "dark",
  isDark: true,
  bg: "#050816",
  bgSecondary: "#0A1026",
  sidebarBg: "rgba(18, 22, 48, 0.68)",
  sidebarBorder: "rgba(255, 255, 255, 0.11)",
  glass: "rgba(255, 255, 255, 0.065)",
  glassHover: "rgba(255, 255, 255, 0.11)",
  glassStrong: "rgba(18, 24, 52, 0.78)",
  glassBorder: "rgba(255, 255, 255, 0.13)",
  glassBorderStrong: "rgba(167, 139, 250, 0.35)",
  inputBg: "rgba(15, 20, 44, 0.68)",
  chipBg: "rgba(255, 255, 255, 0.08)",
  text: "#F8FAFC",
  textSecondary: "#CBD5E1",
  textMuted: "#94A3B8",
  accent: "#7C3AED",
  accentBlue: "#3B82F6",
  accentCyan: "#38BDF8",
  accentAmber: "#FB923C",
  success: "#10B981",
  danger: "#F43F5E",
  activePillGradient: ["#6366F1", "#9333EA", "#FDBA74", "#F97316"],
  primaryGradient: ["#5B4BFF", "#7C3AED", "#3B82F6"],
  sendGradient: ["#6366F1", "#A855F7", "#FDBA74", "#F97316"],
  userBubbleGradient: ["#5B4BFF", "#7C3AED"],
  aiBubbleBg: "rgba(255, 255, 255, 0.07)",
  divider: "rgba(255, 255, 255, 0.09)",
  shadowColor: "#4F46E5",
};

export const LIGHT_THEME = {
  mode: "light",
  isDark: false,
  bg: "#F2F4FB",
  bgSecondary: "#E9EEFA",
  sidebarBg: "rgba(255, 255, 255, 0.74)",
  sidebarBorder: "rgba(99, 102, 241, 0.15)",
  glass: "rgba(255, 255, 255, 0.72)",
  glassHover: "rgba(255, 255, 255, 0.92)",
  glassStrong: "rgba(255, 255, 255, 0.9)",
  glassBorder: "rgba(99, 102, 241, 0.16)",
  glassBorderStrong: "rgba(99, 102, 241, 0.38)",
  inputBg: "rgba(255, 255, 255, 0.85)",
  chipBg: "rgba(99, 102, 241, 0.08)",
  text: "#0F172A",
  textSecondary: "#334155",
  textMuted: "#64748B",
  accent: "#6D28D9",
  accentBlue: "#2563EB",
  accentCyan: "#0284C7",
  accentAmber: "#EA580C",
  success: "#059669",
  danger: "#E11D48",
  activePillGradient: ["#6366F1", "#8B5CF6", "#FDBA74", "#F97316"],
  primaryGradient: ["#4F46E5", "#7C3AED", "#2563EB"],
  sendGradient: ["#6366F1", "#A855F7", "#FDBA74", "#F97316"],
  userBubbleGradient: ["#4F46E5", "#7C3AED"],
  aiBubbleBg: "rgba(255, 255, 255, 0.88)",
  divider: "rgba(15, 23, 42, 0.08)",
  shadowColor: "#6366F1",
};

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [mode, setMode] = useState("dark");

  useEffect(() => {
    AsyncStorage.getItem(THEME_STORAGE_KEY)
      .then((saved) => {
        if (saved === "light" || saved === "dark") {
          setMode(saved);
        }
      })
      .catch(() => {});
  }, []);

  const setThemeMode = (nextMode) => {
    setMode(nextMode);
    AsyncStorage.setItem(THEME_STORAGE_KEY, nextMode).catch(() => {});
  };

  const toggleTheme = () => {
    setThemeMode(mode === "dark" ? "light" : "dark");
  };

  const value = useMemo(() => {
    const theme = mode === "dark" ? DARK_THEME : LIGHT_THEME;
    return {
      theme,
      mode,
      isDark: mode === "dark",
      toggleTheme,
      setThemeMode,
    };
  }, [mode]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useTheme must be used inside ThemeProvider");
  }
  return ctx;
}

