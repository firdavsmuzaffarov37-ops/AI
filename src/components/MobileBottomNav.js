import React, { useState } from "react";
import { Modal, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import {
  Image as ImageIcon,
  Languages,
  LayoutGrid,
  MessageSquare,
  NotebookPen,
  PenTool,
  Sparkles,
  User,
  X,
} from "lucide-react-native";
import { useTheme } from "../context/ThemeContext";

const TABS = [
  { key: "Dashboard", label: "Home", icon: LayoutGrid },
  { key: "Chat", label: "AI Chat", icon: MessageSquare },
  { key: "Tools", label: "AI Studio", icon: Sparkles },
  { key: "Notes", label: "Notes", icon: NotebookPen },
  { key: "Profile", label: "Profile", icon: User },
];

const STUDIO_ROUTES = [
  { key: "DeepResearch", label: "Deep Research", desc: "Multi-source AI reports", icon: Sparkles, colors: ["#2563EB", "#06B6D4"] },
  { key: "ImageGenerator", label: "AI Image Gen", desc: "Text-to-image HD studio", icon: ImageIcon, colors: ["#9333EA", "#EC4899"] },
  { key: "Writer", label: "AI Writer", desc: "Articles, copy & emails", icon: PenTool, colors: ["#059669", "#06B6D4"] },
  { key: "Translator", label: "AI Translator", desc: "12+ global languages", icon: Languages, colors: ["#7C3AED", "#3B82F6"] },
];

export default function MobileBottomNav({ activeRoute, onNavigate }) {
  const { theme, isDark } = useTheme();
  const [studioOpen, setStudioOpen] = useState(false);

  const isStudioRoute = ["DeepResearch", "ImageGenerator", "Writer", "Translator"].includes(activeRoute);

  return (
    <>
      <View style={styles.outerWrap}>
        <View
          style={[
            styles.bar,
            {
              backgroundColor: isDark ? "rgba(15, 20, 46, 0.88)" : "rgba(255, 255, 255, 0.92)",
              borderColor: theme.glassBorder,
              ...(Platform.OS === "web"
                ? {
                    backdropFilter: "blur(24px)",
                    WebkitBackdropFilter: "blur(24px)",
                    boxShadow: isDark
                      ? "0 14px 40px rgba(0,0,0,0.55)"
                      : "0 10px 30px rgba(79,70,229,0.16)",
                  }
                : {
                    shadowColor: "#000",
                    shadowOpacity: 0.3,
                    shadowRadius: 16,
                    shadowOffset: { width: 0, height: 8 },
                    elevation: 12,
                  }),
            },
          ]}
        >
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive =
              tab.key === "Tools" ? isStudioRoute || studioOpen : activeRoute === tab.key;

            return (
              <Pressable
                key={tab.key}
                onPress={() => {
                  if (tab.key === "Tools") {
                    setStudioOpen(true);
                  } else {
                    setStudioOpen(false);
                    onNavigate(tab.key);
                  }
                }}
                style={styles.tabBtn}
              >
                {isActive ? (
                  <LinearGradient
                    colors={theme.activePillGradient}
                    start={{ x: 0, y: 0.5 }}
                    end={{ x: 1, y: 0.5 }}
                    style={styles.activeIconPill}
                  >
                    <Icon size={18} color="#FFFFFF" strokeWidth={2.2} />
                  </LinearGradient>
                ) : (
                  <View style={styles.idleIconPill}>
                    <Icon size={19} color={theme.textMuted} strokeWidth={1.9} />
                  </View>
                )}
                <Text
                  style={[
                    styles.tabLabel,
                    { color: isActive ? theme.text : theme.textMuted },
                  ]}
                >
                  {tab.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* Mobile AI Studio Quick Launcher Sheet */}
      <Modal
        visible={studioOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setStudioOpen(false)}
      >
        <Pressable style={styles.modalBackdrop} onPress={() => setStudioOpen(false)}>
          <Pressable
            onPress={(e) => e.stopPropagation()}
            style={[
              styles.sheet,
              {
                backgroundColor: isDark ? "#0D132E" : "#FFFFFF",
                borderColor: theme.glassBorderStrong,
              },
            ]}
          >
            <View style={styles.sheetHeader}>
              <View>
                <Text style={[styles.sheetTitle, { color: theme.text }]}>ORBYTE AI Studios</Text>
                <Text style={[styles.sheetSub, { color: theme.textMuted }]}>
                  Pick a specialized AI workspace
                </Text>
              </View>
              <Pressable
                onPress={() => setStudioOpen(false)}
                style={[styles.closeBtn, { backgroundColor: theme.chipBg }]}
              >
                <X size={18} color={theme.textSecondary} />
              </Pressable>
            </View>

            <View style={styles.studioGrid}>
              {STUDIO_ROUTES.map((item) => {
                const Icon = item.icon;
                return (
                  <Pressable
                    key={item.key}
                    onPress={() => {
                      setStudioOpen(false);
                      onNavigate(item.key);
                    }}
                    style={[
                      styles.studioCard,
                      {
                        backgroundColor: theme.glass,
                        borderColor:
                          activeRoute === item.key ? theme.glassBorderStrong : theme.glassBorder,
                      },
                    ]}
                  >
                    <LinearGradient colors={item.colors} style={styles.studioIcon}>
                      <Icon size={19} color="#FFFFFF" />
                    </LinearGradient>
                    <Text style={[styles.studioName, { color: theme.text }]}>{item.label}</Text>
                    <Text style={[styles.studioDesc, { color: theme.textMuted }]}>{item.desc}</Text>
                  </Pressable>
                );
              })}
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  outerWrap: {
    paddingHorizontal: 14,
    paddingBottom: Platform.OS === "ios" ? 20 : 12,
    paddingTop: 6,
  },
  bar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    borderRadius: 26,
    borderWidth: 1,
    paddingVertical: 8,
    paddingHorizontal: 6,
  },
  tabBtn: {
    alignItems: "center",
    justifyContent: "center",
    minWidth: 56,
    gap: 3,
  },
  activeIconPill: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
  },
  idleIconPill: {
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  tabLabel: {
    fontSize: 10.5,
    fontWeight: "700",
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(3, 6, 18, 0.72)",
    justifyContent: "flex-end",
    padding: 14,
  },
  sheet: {
    borderRadius: 28,
    borderWidth: 1,
    padding: 20,
    marginBottom: 10,
  },
  sheetHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  sheetTitle: {
    fontSize: 18,
    fontWeight: "800",
  },
  sheetSub: {
    fontSize: 12.5,
    marginTop: 2,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
  },
  studioGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  studioCard: {
    width: "48%",
    borderRadius: 20,
    borderWidth: 1,
    padding: 14,
  },
  studioIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  studioName: {
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 3,
  },
  studioDesc: {
    fontSize: 11.5,
    lineHeight: 16,
  },
});

