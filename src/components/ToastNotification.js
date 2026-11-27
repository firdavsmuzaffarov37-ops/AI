import React from "react";
import { Platform, StyleSheet, Text, View } from "react-native";
import { CheckCircle2, Info } from "lucide-react-native";
import { useAppData } from "../context/AppDataContext";
import { useTheme } from "../context/ThemeContext";

export default function ToastNotification() {
  const { toast } = useAppData();
  const { theme, isDark } = useTheme();

  if (!toast) return null;

  return (
    <View pointerEvents="none" style={styles.container}>
      <View
        style={[
          styles.pill,
          {
            backgroundColor: isDark ? "rgba(18, 24, 54, 0.94)" : "rgba(15, 23, 42, 0.92)",
            borderColor:
              toast.type === "success"
                ? "rgba(16, 185, 129, 0.55)"
                : "rgba(167, 139, 250, 0.45)",
            ...(Platform.OS === "web"
              ? {
                  backdropFilter: "blur(18px)",
                  boxShadow: "0 12px 30px rgba(0,0,0,0.35)",
                }
              : {}),
          },
        ]}
      >
        {toast.type === "success" ? (
          <CheckCircle2 size={16} color={theme.success} />
        ) : (
          <Info size={16} color="#A78BFA" />
        )}
        <Text style={styles.text}>{toast.message}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    top: Platform.OS === "web" ? 18 : 52,
    left: 0,
    right: 0,
    alignItems: "center",
    zIndex: 999,
  },
  pill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: 1,
  },
  text: {
    color: "#F8FAFC",
    fontSize: 13,
    fontWeight: "600",
  },
});

