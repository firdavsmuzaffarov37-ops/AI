import React, { useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import {
  Bell,
  Check,
  Cpu,
  LogIn,
  LogOut,
  Mic,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
  User,
} from "lucide-react-native";
import GlassCard from "../components/GlassCard";
import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";
import { useAppData } from "../context/AppDataContext";
import { useLanguage } from "../context/LanguageContext";

const MODELS = ["Orbyte Nova 4.0", "Orbyte Ultra Reasoner", "Orbyte Turbo Mini"];
const CREATIVITY_LEVELS = ["Precise", "Balanced", "Creative"];

export default function ProfileSettingsScreen({ onOpenAuth }) {
  const { width } = useWindowDimensions();
  const isMobile = width < 768;

  const { theme, isDark, setThemeMode } = useTheme();
  const { user, updateProfile, getInitials, logout } = useAuth();
  const { currentLang, setLanguage, t, supportedLanguages } = useLanguage();
  const { conversations, notes, reports, images, aiSettings, updateAiSettings, showToast } =
    useAppData();

  const [fullName, setFullName] = useState(user?.fullName || "Alex Morgan");
  const [role, setRole] = useState(user?.role || "AI Product Architect");
  const [bio, setBio] = useState(user?.bio || "");

  const handleSaveProfile = () => {
    updateProfile({
      fullName: fullName.trim() || "Alex Morgan",
      role: role.trim() || "Member",
      bio: bio.trim(),
    });
    showToast("Profile updated", "success");
  };

  const handleSignOut = () => {
    logout();
    if (onOpenAuth) onOpenAuth("Login");
  };

  const stats = [
    { label: "Conversations", value: conversations.length, color: "#818CF8" },
    { label: "AI Notes", value: notes.length, color: "#FB923C" },
    { label: "Research Reports", value: reports.length, color: "#38BDF8" },
    { label: "Vision Artworks", value: images.length, color: "#F472B6" },
  ];

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[styles.content, { paddingHorizontal: isMobile ? 16 : 30 }]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <View style={styles.badge}>
          <User size={13} color="#A78BFA" />
          <Text style={styles.badgeText}>ACCOUNT & INTELLIGENCE</Text>
        </View>
        <Text style={[styles.title, { color: theme.text }]}>Profile & AI Settings</Text>
        <Text style={[styles.subtitle, { color: theme.textMuted }]}>
          Customize your identity, visual appearance, and neural assistant preferences.
        </Text>
      </View>

      {/* Workspace Stats */}
      <View style={styles.statsGrid}>
        {stats.map((s) => (
          <View key={s.label} style={{ width: isMobile ? "47.8%" : "23.5%" }}>
            <GlassCard padding={16} radius={20}>
              <Text style={[styles.statValue, { color: s.color }]}>{s.value}</Text>
              <Text style={[styles.statLabel, { color: theme.textMuted }]}>{s.label}</Text>
            </GlassCard>
          </View>
        ))}
      </View>

      <View style={[styles.columns, isMobile && { flexDirection: "column" }]}>
        {/* Profile Card */}
        <GlassCard strong padding={20} radius={24} style={{ flex: 1 }}>
          <View style={styles.profileHead}>
            <LinearGradient colors={["#6366F1", "#A855F7", "#FB923C"]} style={styles.bigAvatar}>
              <Text style={styles.bigAvatarText}>{getInitials(fullName)}</Text>
            </LinearGradient>
            <View style={{ flex: 1 }}>
              <Text style={[styles.profileName, { color: theme.text }]}>{user?.fullName}</Text>
              <Text style={[styles.profileEmail, { color: theme.textMuted }]}>{user?.email}</Text>
              <View style={styles.planBadge}>
                <Sparkles size={11} color="#FDBA74" />
                <Text style={styles.planText}>{user?.plan || "Orbyte Pro"} · {user?.joinedAt}</Text>
              </View>
            </View>
          </View>

          <Text style={[styles.fieldLabel, { color: theme.textMuted }]}>Full Name</Text>
          <TextInput
            value={fullName}
            onChangeText={setFullName}
            style={[styles.input, { color: theme.text, backgroundColor: theme.inputBg, borderColor: theme.glassBorder }]}
          />

          <Text style={[styles.fieldLabel, { color: theme.textMuted }]}>Role / Title</Text>
          <TextInput
            value={role}
            onChangeText={setRole}
            style={[styles.input, { color: theme.text, backgroundColor: theme.inputBg, borderColor: theme.glassBorder }]}
          />

          <Text style={[styles.fieldLabel, { color: theme.textMuted }]}>Bio</Text>
          <TextInput
            value={bio}
            onChangeText={setBio}
            multiline
            style={[styles.textarea, { color: theme.text, backgroundColor: theme.inputBg, borderColor: theme.glassBorder }]}
          />

          <Pressable onPress={handleSaveProfile} style={{ marginTop: 14 }}>
            <LinearGradient colors={theme.primaryGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.saveBtn}>
              <Check size={16} color="#FFFFFF" />
              <Text style={styles.saveBtnText}>Save Profile Changes</Text>
            </LinearGradient>
          </Pressable>

          {/* Authentication Controls */}
          <View style={[styles.authRow, { borderTopColor: theme.divider }]}>
            <Pressable
              onPress={() => onOpenAuth && onOpenAuth("Login")}
              style={[styles.authBtn, { backgroundColor: theme.chipBg, borderColor: theme.glassBorder }]}
            >
              <LogIn size={15} color={theme.textSecondary} />
              <Text style={[styles.authBtnText, { color: theme.textSecondary }]}>
                Login / Switch Account
              </Text>
            </Pressable>

            <Pressable
              onPress={handleSignOut}
              style={[styles.authBtn, { backgroundColor: "rgba(244, 63, 94, 0.14)", borderColor: "rgba(244, 63, 94, 0.35)" }]}
            >
              <LogOut size={15} color="#FB7185" />
              <Text style={[styles.authBtnText, { color: "#FB7185" }]}>Sign Out</Text>
            </Pressable>
          </View>
        </GlassCard>

        {/* Appearance & AI Settings */}
        <View style={{ flex: 1, gap: 16 }}>
          {/* Light & Dark Theme Switcher */}
          <GlassCard padding={20} radius={24}>
            <Text style={[styles.cardHeading, { color: theme.text }]}>Appearance Mode</Text>
            <Text style={[styles.cardSub, { color: theme.textMuted }]}>
              Switch smoothly between cosmic dark navy and luminous frosted light mode.
            </Text>

            <View style={styles.themeRow}>
              <Pressable
                onPress={() => setThemeMode("dark")}
                style={[
                  styles.themeOption,
                  {
                    backgroundColor: "#080D24",
                    borderColor: isDark ? "#A78BFA" : theme.glassBorder,
                    borderWidth: isDark ? 2 : 1,
                  },
                ]}
              >
                <Moon size={20} color="#A78BFA" />
                <Text style={{ color: "#F8FAFC", fontWeight: "700", marginTop: 8 }}>Dark Navy</Text>
                <Text style={{ color: "#94A3B8", fontSize: 11.5 }}>Futuristic Aurora</Text>
              </Pressable>

              <Pressable
                onPress={() => setThemeMode("light")}
                style={[
                  styles.themeOption,
                  {
                    backgroundColor: "#F4F6FC",
                    borderColor: !isDark ? "#6366F1" : theme.glassBorder,
                    borderWidth: !isDark ? 2 : 1,
                  },
                ]}
              >
                <Sun size={20} color="#F97316" />
                <Text style={{ color: "#0F172A", fontWeight: "700", marginTop: 8 }}>Pearl Light</Text>
                <Text style={{ color: "#64748B", fontSize: 11.5 }}>Frosted Daylight</Text>
              </Pressable>
            </View>
          </GlassCard>

          {/* Interface Language Card */}
          <GlassCard padding={20} radius={24}>
            <Text style={[styles.cardHeading, { color: theme.text }]}>
              {currentLang === "uz" ? "Tizim Tili" : currentLang === "ru" ? "Язык интерфейса" : "Interface Language"}
            </Text>
            <Text style={[styles.cardSub, { color: theme.textMuted }]}>
              {currentLang === "uz"
                ? "O'zbek, Rus va Ingliz tillari o'rtasida tanlang."
                : currentLang === "ru"
                ? "Выберите язык: узбекский, русский или английский."
                : "Choose between Uzbek, Russian, and English."}
            </Text>

            <View style={{ flexDirection: "row", gap: 10 }}>
              {supportedLanguages.map((l) => {
                const active = currentLang === l.code;
                return (
                  <Pressable
                    key={l.code}
                    onPress={() => {
                      setLanguage(l.code);
                      showToast(
                        l.code === "uz"
                          ? "Til O'zbekchaga o'zgartirildi"
                          : l.code === "ru"
                          ? "Язык изменен на русский"
                          : "Language switched to English",
                        "success"
                      );
                    }}
                    style={[
                      styles.themeOption,
                      {
                        backgroundColor: active
                          ? isDark
                            ? "rgba(124, 58, 237, 0.35)"
                            : "rgba(99, 102, 241, 0.16)"
                          : theme.chipBg,
                        borderColor: active ? "#A78BFA" : theme.glassBorder,
                        borderWidth: active ? 2 : 1,
                        alignItems: "center",
                      },
                    ]}
                  >
                    <Text style={{ fontSize: 24 }}>{l.flag}</Text>
                    <Text style={{ color: theme.text, fontWeight: "700", marginTop: 6, fontSize: 13 }}>
                      {l.name}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </GlassCard>

          {/* AI Engine Preferences */}
          <GlassCard padding={20} radius={24}>
            <View style={styles.engineHead}>
              <Cpu size={17} color="#38BDF8" />
              <Text style={[styles.cardHeading, { color: theme.text, marginBottom: 0 }]}>
                AI Assistant Engine
              </Text>
            </View>

            <Text style={[styles.fieldLabel, { color: theme.textMuted, marginTop: 14 }]}>Active Model</Text>
            <View style={styles.pillsWrap}>
              {MODELS.map((m) => {
                const active = aiSettings.model === m;
                return (
                  <Pressable
                    key={m}
                    onPress={() => updateAiSettings({ model: m })}
                    style={[
                      styles.pill,
                      {
                        backgroundColor: active ? "rgba(99, 102, 241, 0.28)" : theme.chipBg,
                        borderColor: active ? "#818CF8" : theme.glassBorder,
                      },
                    ]}
                  >
                    <Text style={{ fontSize: 12, fontWeight: "700", color: active ? "#FFFFFF" : theme.textSecondary }}>
                      {m}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <Text style={[styles.fieldLabel, { color: theme.textMuted, marginTop: 14 }]}>Creativity</Text>
            <View style={styles.pillsWrap}>
              {CREATIVITY_LEVELS.map((c) => {
                const active = aiSettings.creativity === c;
                return (
                  <Pressable
                    key={c}
                    onPress={() => updateAiSettings({ creativity: c })}
                    style={[
                      styles.pill,
                      {
                        backgroundColor: active ? "rgba(249, 115, 22, 0.24)" : theme.chipBg,
                        borderColor: active ? "#FB923C" : theme.glassBorder,
                      },
                    ]}
                  >
                    <Text style={{ fontSize: 12, fontWeight: "700", color: active ? "#FFFFFF" : theme.textSecondary }}>
                      {c}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {/* Toggles */}
            <View style={styles.toggleList}>
              <View style={styles.toggleRow}>
                <View style={styles.toggleLeft}>
                  <Mic size={16} color="#A78BFA" />
                  <Text style={[styles.toggleLabel, { color: theme.text }]}>Voice Capture Assistant</Text>
                </View>
                <Switch
                  value={aiSettings.voiceAssistant}
                  onValueChange={(v) => updateAiSettings({ voiceAssistant: v })}
                  trackColor={{ false: "#334155", true: "#7C3AED" }}
                  thumbColor="#FFFFFF"
                />
              </View>

              <View style={styles.toggleRow}>
                <View style={styles.toggleLeft}>
                  <ShieldCheck size={16} color="#34D399" />
                  <Text style={[styles.toggleLabel, { color: theme.text }]}>Auto-Summarize Notes</Text>
                </View>
                <Switch
                  value={aiSettings.autoSummarizeNotes}
                  onValueChange={(v) => updateAiSettings({ autoSummarizeNotes: v })}
                  trackColor={{ false: "#334155", true: "#7C3AED" }}
                  thumbColor="#FFFFFF"
                />
              </View>

              <View style={styles.toggleRow}>
                <View style={styles.toggleLeft}>
                  <Bell size={16} color="#FDBA74" />
                  <Text style={[styles.toggleLabel, { color: theme.text }]}>Smart Insight Alerts</Text>
                </View>
                <Switch
                  value={aiSettings.notifications}
                  onValueChange={(v) => updateAiSettings({ notifications: v })}
                  trackColor={{ false: "#334155", true: "#7C3AED" }}
                  thumbColor="#FFFFFF"
                />
              </View>
            </View>
          </GlassCard>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  content: {
    paddingTop: 20,
    paddingBottom: 44,
    maxWidth: 1080,
    width: "100%",
    alignSelf: "center",
  },
  header: { marginBottom: 18 },
  badge: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 8 },
  badgeText: { fontSize: 11, fontWeight: "800", color: "#A78BFA", letterSpacing: 1 },
  title: { fontSize: 28, fontWeight: "800", letterSpacing: -0.5 },
  subtitle: { fontSize: 14, marginTop: 4 },
  statsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 12, marginBottom: 18 },
  statValue: { fontSize: 26, fontWeight: "800" },
  statLabel: { fontSize: 12.5, fontWeight: "600", marginTop: 3 },
  columns: { flexDirection: "row", gap: 16, alignItems: "flex-start" },
  profileHead: { flexDirection: "row", alignItems: "center", gap: 14, marginBottom: 18 },
  bigAvatar: {
    width: 60,
    height: 60,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  bigAvatarText: { color: "#FFFFFF", fontSize: 21, fontWeight: "800" },
  profileName: { fontSize: 18, fontWeight: "800" },
  profileEmail: { fontSize: 13, marginTop: 2 },
  planBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginTop: 5,
  },
  planText: { color: "#FDBA74", fontSize: 11.5, fontWeight: "700" },
  fieldLabel: {
    fontSize: 11.5,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.7,
    marginBottom: 6,
    marginTop: 10,
  },
  input: {
    height: 44,
    borderRadius: 13,
    borderWidth: 1,
    paddingHorizontal: 13,
    fontSize: 14,
  },
  textarea: {
    minHeight: 74,
    borderRadius: 13,
    borderWidth: 1,
    padding: 13,
    fontSize: 14,
    textAlignVertical: "top",
  },
  saveBtn: {
    height: 44,
    borderRadius: 999,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  saveBtnText: { color: "#FFFFFF", fontSize: 13.5, fontWeight: "700" },
  authRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    borderTopWidth: 1,
    paddingTop: 16,
    marginTop: 18,
  },
  authBtn: {
    flex: 1,
    minWidth: 130,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 14,
    borderWidth: 1,
  },
  authBtnText: { fontSize: 12.5, fontWeight: "700" },
  cardHeading: { fontSize: 17, fontWeight: "800", marginBottom: 4 },
  cardSub: { fontSize: 12.5, lineHeight: 18, marginBottom: 14 },
  themeRow: { flexDirection: "row", gap: 12 },
  themeOption: { flex: 1, borderRadius: 18, padding: 14 },
  engineHead: { flexDirection: "row", alignItems: "center", gap: 8 },
  pillsWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  pill: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999, borderWidth: 1 },
  toggleList: { marginTop: 16, gap: 12 },
  toggleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  toggleLeft: { flexDirection: "row", alignItems: "center", gap: 10 },
  toggleLabel: { fontSize: 13.5, fontWeight: "600" },
});

