import React, { useState } from "react";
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
  ChevronRight,
  Image as ImageIcon,
  Languages,
  LayoutGrid,
  LogOut,
  MessageSquare,
  Moon,
  NotebookPen,
  PanelLeftClose,
  PanelLeftOpen,
  PenTool,
  Search,
  Settings,
  Sparkles,
  SquarePen,
  Sun,
  Trash2,
  User,
} from "lucide-react-native";
import OrbyteLogo from "./OrbyteLogo";
import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";
import { useAppData } from "../context/AppDataContext";
import { useLanguage } from "../context/LanguageContext";

export default function SidebarNav({
  activeRoute,
  onNavigate,
  collapsed,
  onToggleCollapse,
  onOpenAuth,
}) {
  const { theme, isDark, toggleTheme } = useTheme();
  const { user, getInitials, logout } = useAuth();
  const { currentLang, setLanguage, t, supportedLanguages, language } = useLanguage();
  const {
    filteredConversations,
    activeConversationId,
    searchQuery,
    setSearchQuery,
    setActiveConversationId,
    createConversation,
    deleteConversation,
  } = useAppData();

  const [showSearch, setShowSearch] = useState(false);

  const menuItems = [
    { key: "Dashboard", label: t.dashboard || "Dashboard", icon: LayoutGrid },
    { key: "Chat", label: t.aiAssistant || "AI Assistant", icon: Sparkles },
    { key: "Notes", label: t.smartNotes || "Smart Notes", icon: NotebookPen },
    { key: "DeepResearch", label: t.deepResearch || "Deep Research", icon: Search },
    { key: "ImageGenerator", label: t.imageGen || "Make an Image", icon: ImageIcon },
    { key: "Writer", label: t.aiWriter || "AI Writer", icon: PenTool },
    { key: "Translator", label: t.aiTranslator || "AI Translator", icon: Languages },
  ];

  const handleOpenConversation = (convId) => {
    setActiveConversationId(convId);
    onNavigate("Chat");
  };

  const handleNewChat = () => {
    createConversation(null, language);
    onNavigate("Chat");
  };

  const handleSignOut = () => {
    logout();
    if (onOpenAuth) {
      onOpenAuth("Login");
    } else {
      onNavigate("Login");
    }
  };

  return (
    <View
      style={[
        styles.sidebar,
        {
          width: collapsed ? 76 : 268,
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
      {/* 1. Header: Brand + ChatGPT-style Search & Collapse controls */}
      <View style={[styles.header, collapsed && styles.headerCollapsed]}>
        <Pressable onPress={() => onNavigate("Dashboard")} style={{ flexShrink: 0 }}>
          <OrbyteLogo size={32} compact={collapsed} />
        </Pressable>

        {!collapsed ? (
          <View style={styles.headerControls}>
            <Pressable
              onPress={() => setShowSearch((prev) => !prev)}
              accessibilityLabel="Search conversations"
              style={({ pressed }) => [
                styles.headerActionBtn,
                {
                  backgroundColor: showSearch ? "rgba(124, 58, 237, 0.28)" : theme.chipBg,
                  borderColor: showSearch ? "#A78BFA" : theme.glassBorder,
                  opacity: pressed ? 0.75 : 1,
                },
              ]}
            >
              <Search size={15} color={showSearch ? "#FFFFFF" : theme.textSecondary} />
            </Pressable>

            <Pressable
              onPress={onToggleCollapse}
              accessibilityLabel="Collapse sidebar"
              style={({ pressed }) => [
                styles.headerActionBtn,
                {
                  backgroundColor: theme.chipBg,
                  borderColor: theme.glassBorder,
                  opacity: pressed ? 0.75 : 1,
                },
              ]}
            >
              <PanelLeftClose size={16} color={theme.textSecondary} />
            </Pressable>
          </View>
        ) : (
          <Pressable
            onPress={onToggleCollapse}
            accessibilityLabel="Expand sidebar"
            style={[
              styles.expandBtn,
              { backgroundColor: theme.chipBg, borderColor: theme.glassBorder },
            ]}
          >
            <PanelLeftOpen size={16} color={theme.textSecondary} />
          </Pressable>
        )}
      </View>

      {/* Inline Search Bar (expands when search button is clicked) */}
      {!collapsed && showSearch && (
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
            placeholder={t.searchChats || "Search conversations..."}
            placeholderTextColor={theme.textMuted}
            style={[styles.searchInput, { color: theme.text }]}
            autoFocus
          />
          {searchQuery ? (
            <Pressable onPress={() => setSearchQuery("")} hitSlop={6}>
              <Text style={{ color: theme.textMuted, fontSize: 13, paddingHorizontal: 4 }}>✕</Text>
            </Pressable>
          ) : null}
        </View>
      )}

      {/* 2. ChatGPT-style Top Action: "Yangi suhbat" (New Chat) Button */}
      <Pressable
        onPress={handleNewChat}
        accessibilityLabel="New chat"
        style={({ pressed }) => [
          styles.chatgptNewBtn,
          {
            backgroundColor: isDark ? "rgba(255, 255, 255, 0.06)" : "rgba(99, 102, 241, 0.08)",
            borderColor: isDark ? "rgba(255, 255, 255, 0.12)" : "rgba(99, 102, 241, 0.2)",
            opacity: pressed ? 0.8 : 1,
          },
          collapsed && styles.chatgptNewBtnCollapsed,
        ]}
      >
        <SquarePen size={18} color={isDark ? "#E0E7FF" : theme.accent} />
        {!collapsed && (
          <Text style={[styles.chatgptNewText, { color: theme.text }]}>
            {t.newChat || "New Chat"}
          </Text>
        )}
      </Pressable>

      {/* 3. Scrollable Area: Navigation Items + Direct Chat History */}
      <ScrollView
        style={styles.scrollArea}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 16 }}
      >
        {/* Navigation Section */}
        <View style={styles.navSection}>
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
        </View>

        {/* 4. Chat History (Tarix) directly inside the sidebar (ChatGPT style) */}
        {!collapsed && (
          <View style={styles.historySection}>
            <View style={styles.historySectionHeader}>
              <Text style={[styles.sectionTitle, { color: theme.textMuted }]}>
                {language === "uz" ? "Suhbatlar tarixi" : language === "ru" ? "История чатов" : "Recent Chats"}
              </Text>
            </View>

            <View style={styles.historyList}>
              {filteredConversations.map((conv) => {
                const isSelected = activeRoute === "Chat" && conv.id === activeConversationId;
                return (
                  <Pressable
                    key={conv.id}
                    onPress={() => handleOpenConversation(conv.id)}
                    style={({ pressed }) => [
                      styles.historyItemRow,
                      {
                        backgroundColor: isSelected
                          ? isDark
                            ? "rgba(124, 58, 237, 0.28)"
                            : "rgba(99, 102, 241, 0.14)"
                          : pressed
                          ? theme.chipBg
                          : "transparent",
                        borderColor: isSelected ? theme.glassBorderStrong : "transparent",
                      },
                    ]}
                  >
                    <MessageSquare
                      size={14}
                      color={isSelected ? "#C4B5FD" : theme.textMuted}
                      style={{ marginRight: 8 }}
                    />
                    <Text
                      style={[
                        styles.historyItemText,
                        {
                          color: isSelected ? "#FFFFFF" : theme.textSecondary,
                          fontWeight: isSelected ? "700" : "500",
                        },
                      ]}
                      numberOfLines={1}
                    >
                      {conv.title}
                    </Text>

                    <Pressable
                      onPress={(e) => {
                        e.stopPropagation?.();
                        deleteConversation(conv.id);
                      }}
                      hitSlop={8}
                      accessibilityLabel="Delete chat"
                      style={styles.historyDeleteBtn}
                    >
                      <Trash2 size={13} color={theme.textMuted} />
                    </Pressable>
                  </Pressable>
                );
              })}

              {filteredConversations.length === 0 && (
                <Text style={[styles.emptyRecent, { color: theme.textMuted }]}>
                  {language === "uz" ? "Hozircha suhbatlar yo'q" : "No conversations yet"}
                </Text>
              )}
            </View>
          </View>
        )}
      </ScrollView>

      {/* 5. Footer: Language Switcher, Theme Toggle, Profile & Auth */}
      <View style={[styles.footer, { borderTopColor: theme.divider }]}>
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

        {/* AI Settings / Profile Button */}
        <Pressable
          onPress={() => onNavigate("Profile")}
          style={[
            styles.footerBtn,
            collapsed && styles.navItemCollapsed,
            activeRoute === "Profile" && {
              backgroundColor: isDark ? "rgba(124, 58, 237, 0.25)" : "rgba(99, 102, 241, 0.14)",
              borderRadius: 12,
            },
          ]}
        >
          <Settings
            size={17}
            color={activeRoute === "Profile" ? "#A78BFA" : theme.textSecondary}
          />
          {!collapsed && (
            <Text
              style={[
                styles.footerBtnText,
                { color: activeRoute === "Profile" ? theme.text : theme.textSecondary },
              ]}
            >
              {t.aiSettings || "AI Sozlamalari"}
            </Text>
          )}
        </Pressable>

        {/* User Card (clicking opens Profile & AI Settings) */}
        <Pressable
          onPress={() => onNavigate("Profile")}
          style={[
            styles.userCard,
            {
              backgroundColor: isDark ? "rgba(255,255,255,0.04)" : "rgba(99,102,241,0.06)",
              borderColor: activeRoute === "Profile" ? "#A78BFA" : theme.glassBorder,
            },
            collapsed && styles.userCardCollapsed,
          ]}
        >
          <View style={[styles.avatar, { backgroundColor: theme.primaryGradient[0] }]}>
            <Text style={styles.avatarText}>{getInitials(user?.fullName || user?.name || "OR")}</Text>
          </View>

          {!collapsed && (
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text style={[styles.userName, { color: theme.text }]} numberOfLines={1}>
                {user?.fullName || user?.name || "Firdavs"}
              </Text>
              <Text style={[styles.userPlan, { color: theme.accentCyan }]}>
                {user?.plan || t.proPlan || "Orbyte Pro"}
              </Text>
            </View>
          )}

          {!collapsed && (
            <Pressable
              onPress={(e) => {
                if (e && e.stopPropagation) e.stopPropagation();
                handleSignOut();
              }}
              accessibilityLabel="Sign out"
              hitSlop={8}
              style={{ padding: 4 }}
            >
              <LogOut size={15} color={theme.textMuted} />
            </Pressable>
          )}
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  sidebar: {
    borderRadius: 24,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 16,
    margin: 12,
    marginRight: 4,
    justifyContent: "space-between",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 4,
    marginBottom: 12,
  },
  headerCollapsed: {
    flexDirection: "column",
    gap: 12,
    alignItems: "center",
  },
  headerControls: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  headerActionBtn: {
    width: 32,
    height: 32,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  expandBtn: {
    width: 34,
    height: 32,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 6,
  },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    paddingHorizontal: 10,
    height: 36,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 12.5,
  },
  chatgptNewBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 12,
  },
  chatgptNewBtnCollapsed: {
    justifyContent: "center",
    paddingHorizontal: 0,
  },
  chatgptNewText: {
    fontSize: 13.5,
    fontWeight: "700",
  },
  scrollArea: {
    flex: 1,
  },
  navSection: {
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.8,
    paddingHorizontal: 6,
  },
  navItemWrap: {
    marginBottom: 3,
  },
  navItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    paddingVertical: 9,
    paddingHorizontal: 12,
    borderRadius: 12,
  },
  navItemActive: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    paddingVertical: 9,
    paddingHorizontal: 14,
    borderRadius: 12,
  },
  navItemCollapsed: {
    justifyContent: "center",
    paddingHorizontal: 0,
  },
  navText: {
    fontSize: 13,
    fontWeight: "600",
  },
  navTextActive: {
    fontSize: 13,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  historySection: {
    marginTop: 10,
    borderTopWidth: 1,
    borderTopColor: "rgba(255, 255, 255, 0.08)",
    paddingTop: 10,
  },
  historySectionHeader: {
    marginBottom: 6,
  },
  historyList: {
    gap: 2,
  },
  historyItemRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
  },
  historyItemText: {
    flex: 1,
    fontSize: 12.5,
  },
  historyDeleteBtn: {
    padding: 3,
    opacity: 0.65,
  },
  emptyRecent: {
    fontSize: 12,
    paddingHorizontal: 8,
    paddingVertical: 6,
    fontStyle: "italic",
  },
  footer: {
    paddingTop: 10,
    borderTopWidth: 1,
    gap: 8,
  },
  langSelectorRow: {
    flexDirection: "row",
    gap: 5,
    marginBottom: 2,
  },
  langPill: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
  },
  langFlagText: {
    fontSize: 11,
  },
  langCodeText: {
    fontSize: 10.5,
    fontWeight: "800",
    letterSpacing: 0.5,
  },
  footerBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    paddingVertical: 8,
    paddingHorizontal: 8,
    borderRadius: 10,
  },
  footerBtnText: {
    fontSize: 12.5,
    fontWeight: "600",
  },
  userCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 8,
    borderRadius: 14,
    borderWidth: 1,
  },
  userCardCollapsed: {
    justifyContent: "center",
    padding: 6,
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "800",
  },
  userName: {
    fontSize: 12.5,
    fontWeight: "700",
  },
  userPlan: {
    fontSize: 10.5,
    fontWeight: "600",
  },
});
