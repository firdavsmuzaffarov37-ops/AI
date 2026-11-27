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
  ChevronRight,
  Database,
  Globe,
  LogOut,
  Moon,
  Save,
  Shield,
  Sparkles,
  Sun,
  User,
  Volume2,
  Zap,
} from "lucide-react-native";
import GlassCard from "../components/GlassCard";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { useAppData } from "../context/AppDataContext";

const AI_MODELS = [
  { id: "Orbyte Nova 4.0", label: "Orbyte Nova 4.0", desc: "Flagship ambient intelligence engine" },
  { id: "Orbyte Flash 2.5", label: "Orbyte Flash 2.5", desc: "Ultra-low latency for instant voice" },
  { id: "DeepSynth 1.0", label: "DeepSynth 1.0", desc: "Specialized for multi-source research" },
];

export default function ProfileScreen({ navigation }) {
  const { width } = useWindowDimensions();
  const isMobile = width < 768;

  const { theme, isDark, toggleTheme } = useTheme();
  const { user, updateProfile, getInitials, logout } = useAuth();
  const { aiSettings, updateAiSettings, notes, conversations, reports, images, showToast } =
    useAppData();

  const [fullName, setFullName] = useState(user?.fullName || "");
  const [role, setRole] = useState(user?.role || "");
  const [bio, setBio] = useState(user?.bio || "");

  const handleSaveProfile = () => {
    updateProfile({ fullName, role, bio });
    showToast("Profile updated successfully", "success");
  };

  const handleLogout = () => {
    logout();
    showToast("Signed out of ORBYTE");
    navigation.navigate("Auth");
  };

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[styles.content, { paddingHorizontal: isMobile ? 16 : 30 }]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.text }]}>Settings & Profile</Text>
        <Text style={[styles.subtitle, { color: theme.textMuted }]}>
          Manage your personal workspace, AI preferences, security, and appearance.
        </Text>
      </View>

      {/* Hero Profile Overview Card */}
      <GlassCard strong padding={22} radius={26} style={{ marginBottom: 20 }}>
        <View style={[styles.profileHeroRow, isMobile && { flexDirection: "column", alignItems: "center", textAlign: "center" }]}>
          <LinearGradient colors={["#6366F1", "#A855F7", "#FB923C"]} style={styles.largeAvatar}>
            <Text style={styles.largeAvatarText}>{getInitials()}</Text>
          </LinearGradient>

          <View style={[styles.heroInfo, isMobile && { alignItems: "center" }]}>
            <View style={styles.nameBadgeRow}>
              <Text style={[styles.heroName, { color: theme.text }]}>{user?.fullName}</Text>
              <View style={styles.planPill}>
                <Sparkles size={11} color="#C4B5FD" />
                <Text style={styles.planPillText}>{user?.plan || "Orbyte Pro"}</Text>
              </View>
            </View>
            <Text style={[styles.heroEmail, { color: theme.textMuted }]}>{user?.email}</Text>
            <Text style={[styles.heroRole, { color: theme.textSecondary }]}>{user?.role}</Text>
          </View>

          <Pressable onPress={handleLogout} style={[styles.logoutBtn, { borderColor: theme.glassBorder }]}>
            <LogOut size={15} color={theme.danger} />
            <Text style={[styles.logoutText, { color: theme.danger }]}>Sign Out</Text>
          </Pressable>
        </View>

        {/* Workspace Telemetry Stats */}
        <View style={[styles.statsRow, { borderTopColor: theme.divider }]}>
          <View style={styles.statCol}>
            <Text style={[styles.statValue, { color: theme.text }]}>{conversations.length}</Text>
            <Text style={[styles.statLabel, { color: theme.textMuted }]}>Chats</Text>
          </View>
          <View style={styles.statCol}>
            <Text style={[styles.statValue, { color: theme.text }]}>{notes.length}</Text>
            <Text style={[styles.statLabel, { color: theme.textMuted }]}>AI Notes</Text>
          </View>
          <View style={styles.statCol}>
            <Text style={[styles.statValue, { color: theme.text }]}>{reports.length}</Text>
            <Text style={[styles.statLabel, { color: theme.textMuted }]}>Reports</Text>
          </View>
          <View style={styles.statCol}>
            <Text style={[styles.statValue, { color: theme.text }]}>{images.length}</Text>
            <Text style={[styles.statLabel, { color: theme.textMuted }]}>Artworks</Text>
          </View>
        </View>
      </GlassCard>

      {/* Edit Profile Information */}
      <GlassCard padding={20} radius={24} style={{ marginBottom: 20 }}>
        <Text style={[styles.sectionHeading, { color: theme.text }]}>Personal Details</Text>

        <Text style={[styles.inputLabel, { color: theme.textMuted }]}>Full Name</Text>
        <TextInput
          value={fullName}
          onChangeText={setFullName}
          style={[styles.input, { color: theme.text, backgroundColor: theme.inputBg, borderColor: theme.glassBorder }]}
        />

        <Text style={[styles.inputLabel, { color: theme.textMuted, marginTop: 12 }]}>Role / Title</Text>
        <TextInput
          value={role}
          onChangeText={setRole}
          style={[styles.input, { color: theme.text, backgroundColor: theme.inputBg, borderColor: theme.glassBorder }]}
        />

        <Text style={[styles.inputLabel, { color: theme.textMuted, marginTop: 12 }]}>Bio & Focus</Text>
        <TextInput
          value={bio}
          onChangeText={setBio}
          multiline
          style={[styles.bioInput, { color: theme.text, backgroundColor: theme.inputBg, borderColor: theme.glassBorder }]}
        />

        <Pressable onPress={handleSaveProfile} style={styles.saveProfileBtn}>
          <Save size={15} color="#FFFFFF" />
          <Text style={styles.saveProfileText}>Save Profile Changes</Text>
        </Pressable>
      </GlassCard>

      {/* Appearance & Theme Setting */}
      <GlassCard padding={20} radius={24} style={{ marginBottom: 20 }}>
        <Text style={[styles.sectionHeading, { color: theme.text }]}>Appearance & Theme</Text>
        <View style={styles.settingRow}>
          <View style={styles.settingLeft}>
            {isDark ? <Moon size={20} color="#818CF8" /> : <Sun size={20} color="#FB923C" />}
            <View>
              <Text style={[styles.settingTitle, { color: theme.text }]}>Dark Theme</Text>
              <Text style={[styles.settingDesc, { color: theme.textMuted }]}>
                {isDark ? "Futuristic dark navy & aurora glows" : "High-contrast clean light mode"}
              </Text>
            </View>
          </View>
          <Switch
            value={isDark}
            onValueChange={toggleTheme}
            trackColor={{ false: "#CBD5E1", true: "#7C3AED" }}
            thumbColor={isDark ? "#FB923C" : "#FFFFFF"}
          />
        </View>
      </GlassCard>

      {/* AI Model & Engine Preferences */}
      <GlassCard padding={20} radius={24} style={{ marginBottom: 20 }}>
        <Text style={[styles.sectionHeading, { color: theme.text }]}>AI Neural Engine</Text>
        <Text style={[styles.settingDesc, { color: theme.textMuted, marginBottom: 14 }]}>
          Choose the default intelligence model powering Chat, Research, and Notes.
        </Text>

        {AI_MODELS.map((model) => {
          const selected = aiSettings.model === model.id;
          return (
            <Pressable
              key={model.id}
              onPress={() => updateAiSettings({ model: model.id })}
              style={[
                styles.modelCard,
                {
                  backgroundColor: selected ? "rgba(124, 58, 237, 0.22)" : theme.chipBg,
                  borderColor: selected ? theme.glassBorderStrong : theme.glassBorder,
                },
              ]}
            >
              <View style={{ flex: 1 }}>
                <Text style={[styles.modelTitle, { color: theme.text }]}>{model.label}</Text>
                <Text style={[styles.modelDesc, { color: theme.textMuted }]}>{model.desc}</Text>
              </View>
              {selected && <Check size={18} color="#C4B5FD" strokeWidth={2.5} />}
            </Pressable>
          );
        })}

        {/* Feature Toggles */}
        <View style={[styles.settingRow, { marginTop: 14 }]}>
          <View style={styles.settingLeft}>
            <Volume2 size={19} color="#38BDF8" />
            <View>
              <Text style={[styles.settingTitle, { color: theme.text }]}>Voice Assistant</Text>
              <Text style={[styles.settingDesc, { color: theme.textMuted }]}>
                Enable real-time audio dictation and speech synthesis
              </Text>
            </View>
          </View>
          <Switch
            value={aiSettings.voiceAssistant}
            onValueChange={(val) => updateAiSettings({ voiceAssistant: val })}
            trackColor={{ false: "#CBD5E1", true: "#38BDF8" }}
          />
        </View>

        <View style={styles.settingRow}>
          <View style={styles.settingLeft}>
            <Sparkles size={19} color="#F59E0B" />
            <View>
              <Text style={[styles.settingTitle, { color: theme.text }]}>Auto-Summarize Notes</Text>
              <Text style={[styles.settingDesc, { color: theme.textMuted }]}>
                Automatically extract key takeaways when notes are saved
              </Text>
            </View>
          </View>
          <Switch
            value={aiSettings.autoSummarizeNotes}
            onValueChange={(val) => updateAiSettings({ autoSummarizeNotes: val })}
            trackColor={{ false: "#CBD5E1", true: "#F59E0B" }}
          />
        </View>

        <View style={styles.settingRow}>
          <View style={styles.settingLeft}>
            <Zap size={19} color="#10B981" />
            <View>
              <Text style={[styles.settingTitle, { color: theme.text }]}>Stream Responses</Text>
              <Text style={[styles.settingDesc, { color: theme.textMuted }]}>
                Display AI tokens as they are generated
              </Text>
            </View>
          </View>
          <Switch
            value={aiSettings.streamResponses}
            onValueChange={(val) => updateAiSettings({ streamResponses: val })}
            trackColor={{ false: "#CBD5E1", true: "#10B981" }}
          />
        </View>
      </GlassCard>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  content: {
    paddingTop: 20,
    paddingBottom: 40,
    maxWidth: 960,
    width: "100%",
    alignSelf: "center",
  },
  header: { marginBottom: 18 },
  title: { fontSize: 28, fontWeight: "800", letterSpacing: -0.5 },
  subtitle: { fontSize: 14, marginTop: 4, lineHeight: 20 },
  profileHeroRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    marginBottom: 18,
  },
  largeAvatar: {
    width: 64,
    height: 64,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  largeAvatarText: {
    color: "#FFFFFF",
    fontSize: 22,
    fontWeight: "800",
  },
  heroInfo: { flex: 1 },
  nameBadgeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flexWrap: "wrap",
  },
  heroName: { fontSize: 20, fontWeight: "800" },
  planPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
    backgroundColor: "rgba(124, 58, 237, 0.28)",
  },
  planPillText: { color: "#C4B5FD", fontSize: 11, fontWeight: "800" },
  heroEmail: { fontSize: 13, marginTop: 2 },
  heroRole: { fontSize: 12.5, fontWeight: "600", marginTop: 2 },
  logoutBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
  },
  logoutText: { fontSize: 12.5, fontWeight: "700" },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingTop: 16,
    borderTopWidth: 1,
  },
  statCol: { alignItems: "center" },
  statValue: { fontSize: 20, fontWeight: "800" },
  statLabel: { fontSize: 11.5, marginTop: 2 },
  sectionHeading: { fontSize: 17, fontWeight: "800", marginBottom: 12 },
  inputLabel: { fontSize: 11.5, fontWeight: "700", textTransform: "uppercase", marginBottom: 6 },
  input: {
    height: 42,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    fontSize: 13.5,
  },
  bioInput: {
    height: 72,
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    fontSize: 13.5,
    textAlignVertical: "top",
  },
  saveProfileBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    backgroundColor: "#7C3AED",
    height: 42,
    borderRadius: 12,
    marginTop: 16,
  },
  saveProfileText: { color: "#FFFFFF", fontSize: 13.5, fontWeight: "700" },
  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 10,
  },
  settingLeft: { flexDirection: "row", alignItems: "center", gap: 12, flex: 1, paddingRight: 10 },
  settingTitle: { fontSize: 14, fontWeight: "700" },
  settingDesc: { fontSize: 12, marginTop: 1 },
  modelCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 8,
  },
  modelTitle: { fontSize: 14, fontWeight: "700" },
  modelDesc: { fontSize: 11.5, marginTop: 2 },
});

