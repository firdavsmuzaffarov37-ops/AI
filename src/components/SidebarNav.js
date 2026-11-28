import React from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import {
  ChevronLeft,
  ChevronRight,
  Image as ImageIcon,
  Languages,
  LayoutGrid,
  LogOut,
  MessageSquare,
  Moon,
  NotebookPen,
  PenTool,
  Plus,
  Search,
  Settings,
  Sparkles,
  Sun,
  User,
} from "lucide-react-native";
import OrbyteLogo from "./OrbyteLogo";
import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";
import { useAppData } from "../context/AppDataContext";
import { useLanguage } from "../context/LanguageContext";

const MENU_ITEMS = [
  { key: "Dashboard", label: "Dashboard", icon: LayoutGrid },
  { key: "Notes", label: "Smart Notes", icon: NotebookPen },
  { key: "Chat", label: "AI Assistant", icon: Sparkles },
  { key: "DeepResearch", label: "Deep Research", icon: Search },
  { key: "ImageGenerator", label: "Make an Image", icon: ImageIcon },
  { key: "Writer", label: "AI Writer", icon: PenTool },
  { key: "Translator", label: "AI Translator", icon: Languages },
  { key: "Profile", label: "Profile", icon: User },
];

export default function SidebarNav({
  activeRoute,
  onNavigate,
  collapsed,
  onToggleCollapse,
  onOpenAuth,
}) {
  const { theme, isDark, toggleTheme } = useTheme();
  const { user, getInitials, logout } = useAuth();
  const { currentLang, setLanguage, t, supportedLanguages } = useLanguage();
  const {
    filteredConversations,
    searchQuery,
    setSearchQuery,
    setActiveConversationId,
    createConversation,
  } = useAppData();

  const menuItems = [
    { key: "Dashboard", label: t.dashboard, icon: LayoutGrid },
    { key: "Notes", label: t.smartNotes, icon: NotebookPen },
    { key: "Chat", label: t.aiAssistant, icon: Sparkles },
    { key: "DeepResearch", label: t.deepResearch, icon: Search },
    { key: "ImageGenerator", label: t.imageGen, icon: ImageIcon },
    { key: "Writer", label: t.aiWriter, icon: PenTool },
    { key: "Translator", label: t.aiTranslator, icon: Languages },
    { key: "Profile", label: t.profile, icon: User },
  ];

  const handleOpenConversation = (convId) => {
    setActiveConversationId(convId);
    onNavigate("Chat");
  };

  const handleNewChat = () => {
    createConversation();
    onNavigate("Chat");
  };

  const handleSignOut = () => {
    logout();
    if (onOpenAuth) onOpenAuth();
  };

  return (
    <View
      style={[
        styles.sidebar,
        {
          width: collapsed ? 80 : 264,
          backgroundColor: theme.sidebarBg,
          borderColor: theme.sidebarBorder,
          ...(Platform.OS === "web"
            ? {
                backdropFilter: "blur(28px)",
                WebkitBackdropFilter: "blur(28px)",
                boxShadow: isDark
                  ? "0 20px 50px rgba(0,0,0,0.42)"
                  : "0 16px 40px rgba(79,70,229,0.08)",
              }
            : {}),
        },
      ]}
    >
      {/* Header: Logo + Collapse Toggle */}
      <View style={[styles.header, collapsed && styles.headerCollapsed]}>
        <Pressable onPress={() => onNavigate("Dashboard")}>
          <OrbyteLogo size={30} compact={collapsed} />
        </Pressable>
        {!collapsed && (
          <Pressable
            onPress={onToggleCollapse}
            accessibilityLabel="Collapse sidebar"
            style={[
              styles.collapseBtn,
              { backgroundColor: theme.chipBg, borderColor: theme.glassBorder },
            ]}
          >
            <ChevronLeft size={16} color={theme.textSecondary} />
          </Pressable>
        )}
      </View>

      {collapsed && (
        <Pressable
          onPress={onToggleCollapse}
          accessibilityLabel="Expand sidebar"
          style={[
            styles.expandBtn,
            { backgroundColor: theme.chipBg, borderColor: theme.glassBorder },
          ]}
        >
          <ChevronRight size={16} color={theme.textSecondary} />
        </Pressable>
      )}

      {/* Search & Quick New Chat */}
      {!collapsed && (
        <View style={styles.searchSection}>
          <View
            style={[
              styles.searchBox,
              { backgroundColor: theme.inputBg, borderColor: theme.glassBorder },
            ]}
          >
            <Search size={14} color={theme.textMuted} />
            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder={t.searchChats}
              placeholderTextColor={theme.textMuted}
              style={[styles.searchInput, { color: theme.text }]}
            />
          </View>
          <Pressable
            onPress={handleNewChat}
            accessibilityLabel="New conversation"
            style={[
              styles.newChatBtn,
              { backgroundColor: "rgba(124, 58, 237, 0.22)", borderColor: theme.glassBorderStrong },
            ]}
          >
            <Plus size={16} color={isDark ? "#E0E7FF" : theme.accent} />
          </Pressable>
        </View>
      )}

      {/* Scrollable Navigation */}
      <ScrollView
        style={styles.scrollArea}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 14 }}
      >
        {!collapsed && (
          <Text style={[styles.sectionTitle, { color: theme.textMuted }]}>{t.menu}</Text>
        )}

        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeRoute === item.key;

          return (
            <Pressable
              key={item.key}
              onPress={() => onNavigate(item.key)}
              style={({ pressed }) => [
                styles.navItemWrap,
                pressed && { opacity: 0.85 },
              ]}
            >
              {isActive ? (
                <LinearGradient
                  colors={theme.activePillGradient}
                  start={{ x: 0, y: 0.5 }}
                  end={{ x: 1, y: 0.5 }}
                  style={[
                    styles.navItemActive,
                    collapsed && styles.navItemCollapsed,
                  ]}
                >
                  <Icon size={18} color="#FFFFFF" strokeWidth={2.2} />
                  {!collapsed && <Text style={styles.navTextActive}>{item.label}</Text>}
                </LinearGradient>
              ) : (
                <View
                  style={[
                    styles.navItem,
                    collapsed && styles.navItemCollapsed,
                  ]}
                >
                  <Icon size={18} color={theme.textSecondary} strokeWidth={1.9} />
                  {!collapsed && (
                    <Text style={[styles.navText, { color: theme.textSecondary }]}>
                      {item.label}
                    </Text>
                  )}
                </View>
              )}
            </Pressable>
          );
        })}

        {/* Recent Conversations */}
        {!collapsed && (
          <View style={styles.recentSection}>
            <Text style={[styles.sectionTitle, { color: theme.textMuted }]}>
              {t.recentConversations}
            </Text>
            {filteredConversations.slice(0, 4).map((conv) => (
              <Pressable
                key={conv.id}
                onPress={() => handleOpenConversation(conv.id)}
                style={({ pressed }) => [
                  styles.recentItem,
                  {
                    backgroundColor: pressed ? theme.chipBg : "transparent",
                  },
                ]}
              >
                <View style={styles.recentDot} />
                <View style={{ flex: 1 }}>
                  <Text
                    style={[styles.recentTitle, { color: theme.textSecondary }]}
                    numberOfLines={1}
                  >
                    {conv.title}
                  </Text>
                  <Text style={[styles.recentTime, { color: theme.textMuted }]}>
                    {conv.updatedAt}
                  </Text>
                </View>
              </Pressable>
            ))}
            {filteredConversations.length === 0 && (
              <Text style={[styles.emptyRecent, { color: theme.textMuted }]}>
                No matching chats
              </Text>
            )}
          </View>
        )}
      </ScrollView>

      {/* Footer: General, Language Switcher, Theme Toggle, Profile & Auth */}
      <View style={[styles.footer, { borderTopColor: theme.divider }]}>
        {!collapsed && (
          <Text style={[styles.sectionTitle, { color: theme.textMuted, marginBottom: 6 }]}>
            {t.general}
          </Text>
        )}

        {/* Language Selector (UZ | RU | EN) */}
        {!collapsed && (
          <View style={styles.langSelectorRow}>
            {supportedLanguages.map((l) => {
              const active = currentLang === l.code;
              return (
                <Pressable
                  key={l.code}
                  onPress={() => setLanguage(l.code)}
                  style={[
                    styles.langPill,
                    {
                      backgroundColor: active ? "rgba(124, 58, 237, 0.35)" : theme.chipBg,
                      borderColor: active ? "#A78BFA" : theme.glassBorder,
                    },
                  ]}
                >
                  <Text style={styles.langFlagText}>{l.flag}</Text>
                  <Text
                    style={[
                      styles.langCodeText,
                      { color: active ? "#FFFFFF" : theme.textSecondary },
                    ]}
                  >
                    {l.short}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        )}

        <Pressable
          onPress={toggleTheme}
          style={[styles.footerBtn, collapsed && styles.navItemCollapsed]}
        >
          {isDark ? (
            <Sun size={17} color="#FDBA74" />
          ) : (
            <Moon size={17} color="#6366F1" />
          )}
          {!collapsed && (
            <Text style={[styles.footerBtnText, { color: theme.textSecondary }]}>
              {isDark ? t.lightMode : t.darkMode}
            </Text>
          )}
        </Pressable>

        <Pressable
          onPress={() => onNavigate("Profile")}
          style={[
            styles.footerBtn,
            collapsed && styles.navItemCollapsed,
            activeRoute === "Profile" && {
              backgroundColor: theme.chipBg,
              borderRadius: 14,
            },
          ]}
        >
          <Settings size={17} color={theme.textSecondary} />
          {!collapsed && (
            <Text style={[styles.footerBtnText, { color: theme.textSecondary }]}>
              {t.aiSettings}
            </Text>
          )}
        </Pressable>

        {/* User Profile Row + Sign Out / Auth Switch */}
        <View
          style={[
            styles.userCard,
            collapsed && styles.userCardCollapsed,
            { backgroundColor: theme.glass, borderColor: theme.glassBorder },
          ]}
        >
          <Pressable
            onPress={() => onNavigate("Profile")}
            style={styles.userLeft}
          >
            <LinearGradient
              colors={["#6366F1", "#A855F7"]}
              style={styles.avatar}
            >
              <Text style={styles.avatarText}>{getInitials()}</Text>
            </LinearGradient>
            {!collapsed && (
              <View style={{ flex: 1 }}>
                <Text style={[styles.userName, { color: theme.text }]} numberOfLines={1}>
                  {user?.fullName || "Alex Morgan"}
                </Text>
                <Text style={[styles.userPlan, { color: theme.textMuted }]} numberOfLines={1}>
                  {user?.plan || "Orbyte Pro"}
                </Text>
              </View>
            )}
          </Pressable>

          {!collapsed && (
            <Pressable
              onPress={handleSignOut}
              accessibilityLabel="Sign out or switch account"
              style={styles.logoutBtn}
            >
              <LogOut size={15} color={theme.textMuted} />
            </Pressable>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  sidebar: {
    borderRadius: 26,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 18,
    margin: 14,
    marginRight: 4,
    justifyContent: "space-between",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 4,
    marginBottom: 16,
  },
  headerCollapsed: {
    justifyContent: "center",
  },
  collapseBtn: {
    width: 30,
    height: 30,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  expandBtn: {
    width: 34,
    height: 30,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
    marginBottom: 14,
  },
  searchSection: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 16,
  },
  searchBox: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    paddingHorizontal: 10,
    height: 36,
    borderRadius: 12,
    borderWidth: 1,
  },
  searchInput: {
    flex: 1,
    fontSize: 12.5,
  },
  newChatBtn: {
    width: 36,
    height: 36,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  scrollArea: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.9,
    paddingHorizontal: 8,
    marginBottom: 8,
  },
  navItemWrap: {
    marginBottom: 4,
  },
  navItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 999,
  },
  navItemActive: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 999,
  },
  navItemCollapsed: {
    justifyContent: "center",
    paddingHorizontal: 0,
  },
  navText: {
    fontSize: 13.5,
    fontWeight: "600",
  },
  navTextActive: {
    fontSize: 13.5,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  recentSection: {
    marginTop: 18,
  },
  recentItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 12,
    marginBottom: 2,
  },
  recentDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#818CF8",
  },
  recentTitle: {
    fontSize: 12.5,
    fontWeight: "600",
  },
  recentTime: {
    fontSize: 10.5,
    marginTop: 1,
  },
  emptyRecent: {
    fontSize: 12,
    paddingHorizontal: 10,
    fontStyle: "italic",
  },
  footer: {
    borderTopWidth: 1,
    paddingTop: 12,
    gap: 4,
  },
  footerBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 8,
    paddingHorizontal: 10,
  },
  footerBtnText: {
    fontSize: 13,
    fontWeight: "600",
  },
  langSelectorRow: {
    flexDirection: "row",
    gap: 6,
    paddingHorizontal: 6,
    paddingVertical: 6,
    marginBottom: 4,
  },
  langPill: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
  },
  langFlagText: {
    fontSize: 13,
  },
  langCodeText: {
    fontSize: 11,
    fontWeight: "700",
  },
  userCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 8,
    borderRadius: 16,
    borderWidth: 1,
    marginTop: 6,
  },
  userCardCollapsed: {
    justifyContent: "center",
    padding: 6,
  },
  userLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    flex: 1,
  },
  avatar: {
    width: 34,
    height: 34,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    color: "#FFFFFF",
    fontSize: 12.5,
    fontWeight: "800",
  },
  userName: {
    fontSize: 12.5,
    fontWeight: "700",
  },
  userPlan: {
    fontSize: 10.5,
    fontWeight: "500",
  },
  logoutBtn: {
    padding: 6,
  },
});

