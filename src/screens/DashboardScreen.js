import React, { useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import {
  ArrowRight,
  Clock,
  MessageSquare,
  Moon,
  Plus,
  Search,
  Sparkles,
  Sun,
} from "lucide-react-native";
import RobotHero from "../components/RobotHero";
import PromptBar from "../components/PromptBar";
import FeatureCard from "../components/FeatureCard";
import GlassCard from "../components/GlassCard";
import OrbyteLogo from "../components/OrbyteLogo";
import { AI_FEATURES, QUICK_PROMPTS } from "../data/sampleData";
import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";
import { useAppData } from "../context/AppDataContext";
import { useLanguage } from "../context/LanguageContext";

export default function DashboardScreen({ navigation }) {
  const { width } = useWindowDimensions();
  const isMobile = width < 768;
  const isTablet = width >= 768 && width < 1120;

  const { theme, isDark, toggleTheme } = useTheme();
  const { user, getInitials } = useAuth();
  const { currentLang, setLanguage, t, supportedLanguages } = useLanguage();
  const {
    filteredConversations,
    searchQuery,
    setSearchQuery,
    createConversation,
    sendMessage,
    setActiveConversationId,
    addNote,
    showToast,
  } = useAppData();

  const [prompt, setPrompt] = useState("");
  const [selectedMode, setSelectedMode] = useState(null);

  const handleSubmitPrompt = (text, imagePayload = null) => {
    const clean = (text || "").trim();
    if (!clean && !imagePayload) return;
    setPrompt("");

    if (selectedMode === "notes") {
      addNote({
        title: clean.slice(0, 44),
        content: clean,
        tag: "Ideas",
        accent: "#F59E0B",
      });
      setSelectedMode(null);
      navigation.navigate("Notes");
      return;
    }

    if (selectedMode === "research") {
      setSelectedMode(null);
      navigation.navigate("DeepResearch", { initialTopic: clean });
      return;
    }

    if (selectedMode === "image") {
      setSelectedMode(null);
      navigation.navigate("ImageGenerator", { initialPrompt: clean });
      return;
    }

    if (selectedMode === "writer") {
      setSelectedMode(null);
      navigation.navigate("Writer", { initialTopic: clean });
      return;
    }

    if (selectedMode === "translate") {
      setSelectedMode(null);
      navigation.navigate("Translator", { initialText: clean });
      return;
    }

    const convId = `conv-${Date.now()}`;
    sendMessage(clean, convId, currentLang, imagePayload);
    navigation.navigate("Chat");
  };

  const handleQuickModePress = (modeItem) => {
    if (prompt.trim()) {
      setSelectedMode(modeItem.id);
      showToast(`${modeItem.label} mode selected — press send!`);
    } else {
      navigation.navigate(modeItem.route);
    }
  };

  const handleOpenConversation = (convId) => {
    setActiveConversationId(convId);
    navigation.navigate("Chat");
  };

  const featureCardWidth = isMobile ? "100%" : isTablet ? "48.4%" : "31.8%";

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[
        styles.content,
        { paddingHorizontal: isMobile ? 16 : 32, paddingBottom: isMobile ? 28 : 44 },
      ]}
      showsVerticalScrollIndicator={false}
    >
      {/* Mobile Header Bar */}
      {isMobile && (
        <View style={styles.mobileHeader}>
          <OrbyteLogo size={28} />
          <View style={styles.mobileHeaderRight}>
            <View style={styles.topLangRow}>
              {supportedLanguages.map((l) => (
                <Pressable
                  key={l.code}
                  onPress={() => setLanguage(l.code)}
                  style={[
                    styles.topLangBtn,
                    {
                      backgroundColor: currentLang === l.code ? "rgba(124, 58, 237, 0.35)" : theme.glass,
                      borderColor: currentLang === l.code ? "#A78BFA" : theme.glassBorder,
                    },
                  ]}
                >
                  <Text style={{ fontSize: 10, fontWeight: "700", color: currentLang === l.code ? "#FFFFFF" : theme.textMuted }}>
                    {l.short}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Pressable
              onPress={toggleTheme}
              accessibilityLabel="Toggle theme"
              style={[
                styles.mobileIconBtn,
                { backgroundColor: theme.glass, borderColor: theme.glassBorder },
              ]}
            >
              {isDark ? <Sun size={17} color="#FDBA74" /> : <Moon size={17} color="#6366F1" />}
            </Pressable>
            <Pressable onPress={() => navigation.navigate("Profile")}>
              <LinearGradient colors={["#6366F1", "#A855F7"]} style={styles.mobileAvatar}>
                <Text style={styles.mobileAvatarText}>{getInitials()}</Text>
              </LinearGradient>
            </Pressable>
          </View>
        </View>
      )}

      {/* Desktop Top Status Pill Row */}
      {!isMobile && (
        <View style={styles.desktopTopBar}>
          <View
            style={[
              styles.statusPill,
              { backgroundColor: theme.glass, borderColor: theme.glassBorder },
            ]}
          >
            <View style={styles.onlineDot} />
            <Text style={[styles.statusText, { color: theme.textSecondary }]}>
              ORBYTE NOVA 4.0 · {user?.fullName?.split(" ")[0] || "Alex"}
            </Text>
          </View>

          <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
            {/* Desktop Language Switcher */}
            <View style={styles.topLangRow}>
              {supportedLanguages.map((l) => (
                <Pressable
                  key={l.code}
                  onPress={() => setLanguage(l.code)}
                  style={[
                    styles.topLangBtn,
                    {
                      backgroundColor: currentLang === l.code ? "rgba(124, 58, 237, 0.35)" : theme.glass,
                      borderColor: currentLang === l.code ? "#A78BFA" : theme.glassBorder,
                    },
                  ]}
                >
                  <Text style={{ fontSize: 11, fontWeight: "700", color: currentLang === l.code ? "#FFFFFF" : theme.textMuted }}>
                    {l.flag} {l.short}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Pressable
              onPress={() => {
                createConversation();
                navigation.navigate("Chat");
              }}
            >
              <LinearGradient
                colors={theme.primaryGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.newChatTopBtn}
              >
                <Plus size={15} color="#FFFFFF" />
                <Text style={styles.newChatTopText}>{t.newChat}</Text>
              </LinearGradient>
            </Pressable>
          </View>
        </View>
      )}

      {/* Centerpiece Hero Stage (Matching Orbyte Reference Layout) */}
      <View style={styles.heroSection}>
        <Text
          style={[
            styles.heroTitle,
            {
              color: theme.text,
              fontSize: isMobile ? 26 : 38,
              lineHeight: isMobile ? 34 : 46,
            },
          ]}
        >
          {t.heroTitle}
        </Text>
        <Text style={[styles.heroSubtitle, { color: theme.textMuted }]}>
          {t.heroSubtitle}
        </Text>

        {/* Centerpiece 3D AI Robot Illustration */}
        <RobotHero
          compact={isMobile}
          onInteract={() => showToast("ORBYTE AI: 'Hey there! Need a boost?'")}
        />

        {/* Signature Orbyte Glassmorphic AI Input Composer */}
        <View style={styles.promptWrapper}>
          <PromptBar
            value={prompt}
            onChangeText={setPrompt}
            onSubmit={handleSubmitPrompt}
            onSelectMode={handleQuickModePress}
            activeMode={selectedMode}
          />
        </View>

        {/* Subtle Quick Prompt Suggestions */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.suggestionsRow}
        >
          {QUICK_PROMPTS.map((item, idx) => (
            <Pressable
              key={idx}
              onPress={() => handleSubmitPrompt(item)}
              style={({ pressed }) => [
                styles.suggestionChip,
                {
                  backgroundColor: theme.glass,
                  borderColor: theme.glassBorder,
                  opacity: pressed ? 0.78 : 1,
                },
              ]}
            >
              <Sparkles size={12} color="#A78BFA" />
              <Text style={[styles.suggestionText, { color: theme.textSecondary }]} numberOfLines={1}>
                {item}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      {/* 6 Interactive AI Assistant Feature Cards */}
      <View style={styles.sectionBlock}>
        <View style={styles.sectionHeader}>
          <View>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>
              {t.studiosTitle}
            </Text>
            <Text style={[styles.sectionSub, { color: theme.textMuted }]}>
              {t.studiosSub}
            </Text>
          </View>
        </View>

        <View style={styles.featuresGrid}>
          {AI_FEATURES.map((feature) => (
            <View key={feature.id} style={{ width: featureCardWidth }}>
              <FeatureCard
                feature={feature}
                onPress={(f) => navigation.navigate(f.route)}
              />
            </View>
          ))}
        </View>
      </View>

      {/* Recent Conversations + Instant Search */}
      <View style={styles.sectionBlock}>
        <View style={[styles.sectionHeader, isMobile && { flexDirection: "column", alignItems: "stretch", gap: 10 }]}>
          <View>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>
              {t.recentConversations}
            </Text>
            <Text style={[styles.sectionSub, { color: theme.textMuted }]}>
              {t.heroSubtitle}
            </Text>
          </View>

          <View
            style={[
              styles.searchField,
              {
                backgroundColor: theme.inputBg,
                borderColor: theme.glassBorder,
                width: isMobile ? "100%" : 260,
              },
            ]}
          >
            <Search size={15} color={theme.textMuted} />
            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder={t.searchChats}
              placeholderTextColor={theme.textMuted}
              style={[styles.searchInput, { color: theme.text }]}
            />
          </View>
        </View>

        <View style={styles.recentGrid}>
          {filteredConversations.map((conv) => {
            const msgs = Array.isArray(conv.messages) ? conv.messages : [];
            const lastMsg = msgs.length > 0 ? msgs[msgs.length - 1] : null;
            return (
              <View
                key={conv.id}
                style={{ width: isMobile ? "100%" : "48.8%" }}
              >
                <GlassCard
                  onPress={() => handleOpenConversation(conv.id)}
                  padding={16}
                  radius={20}
                >
                  <View style={styles.convTop}>
                    <View
                      style={[
                        styles.convCategoryPill,
                        { backgroundColor: "rgba(99, 102, 241, 0.16)", borderColor: "rgba(129, 140, 248, 0.3)" },
                      ]}
                    >
                      <MessageSquare size={11} color="#A5B4FC" />
                      <Text style={styles.convCategoryText}>{conv.category || "AI Chat"}</Text>
                    </View>
                    <View style={styles.convTimeRow}>
                      <Clock size={12} color={theme.textMuted} />
                      <Text style={[styles.convTime, { color: theme.textMuted }]}>
                        {conv.updatedAt || "Just now"}
                      </Text>
                    </View>
                  </View>

                  <Text style={[styles.convTitle, { color: theme.text }]} numberOfLines={1}>
                    {conv.title || "Untitled"}
                  </Text>
                  <Text
                    style={[styles.convPreview, { color: theme.textMuted }]}
                    numberOfLines={2}
                  >
                    {lastMsg?.text?.replace(/\*\*/g, "") || "Tap to resume conversation"}
                  </Text>

                  <View style={styles.convFooter}>
                    <Text style={[styles.convMeta, { color: theme.textMuted }]}>
                      {msgs.length} messages
                    </Text>
                    <View style={styles.resumeRow}>
                      <Text style={[styles.resumeText, { color: isDark ? "#C4B5FD" : theme.accent }]}>
                        Open chat
                      </Text>
                      <ArrowRight size={13} color={isDark ? "#C4B5FD" : theme.accent} />
                    </View>
                  </View>
                </GlassCard>
              </View>
            );
          })}

          {filteredConversations.length === 0 && (
            <GlassCard style={{ width: "100%", alignItems: "center", paddingVertical: 28 }}>
              <Text style={[styles.emptyTitle, { color: theme.text }]}>
                No conversations match "{searchQuery}"
              </Text>
              <Text style={[styles.emptySub, { color: theme.textMuted }]}>
                Try another keyword or start a fresh AI Chat above.
              </Text>
            </GlassCard>
          )}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
  },
  content: {
    paddingTop: 18,
    maxWidth: 1120,
    width: "100%",
    alignSelf: "center",
  },
  mobileHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  mobileHeaderRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  topLangRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  topLangBtn: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
  },
  mobileIconBtn: {
    width: 38,
    height: 38,
    borderRadius: 13,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  mobileAvatar: {
    width: 38,
    height: 38,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },
  mobileAvatarText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "800",
  },
  desktopTopBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  statusPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
  onlineDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#10B981",
  },
  statusText: {
    fontSize: 12,
    fontWeight: "600",
  },
  newChatTopBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 15,
    paddingVertical: 9,
    borderRadius: 999,
  },
  newChatTopText: {
    color: "#FFFFFF",
    fontSize: 12.5,
    fontWeight: "700",
  },
  heroSection: {
    alignItems: "center",
    paddingTop: 6,
    paddingBottom: 24,
  },
  heroTitle: {
    fontWeight: "800",
    textAlign: "center",
    letterSpacing: -0.7,
    maxWidth: 640,
  },
  heroSubtitle: {
    fontSize: 14,
    textAlign: "center",
    marginTop: 8,
    marginBottom: 12,
    maxWidth: 520,
    lineHeight: 20,
  },
  promptWrapper: {
    width: "100%",
    maxWidth: 720,
    marginTop: 8,
  },
  suggestionsRow: {
    gap: 8,
    paddingTop: 14,
    paddingHorizontal: 4,
  },
  suggestionChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    maxWidth: 280,
  },
  suggestionText: {
    fontSize: 12,
    fontWeight: "500",
  },
  sectionBlock: {
    marginTop: 18,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "800",
    letterSpacing: -0.3,
  },
  sectionSub: {
    fontSize: 13,
    marginTop: 2,
  },
  featuresGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 14,
  },
  searchField: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 13,
    height: 40,
    borderRadius: 14,
    borderWidth: 1,
  },
  searchInput: {
    flex: 1,
    fontSize: 13.5,
  },
  recentGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 14,
  },
  convTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  convCategoryPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
  },
  convCategoryText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#A5B4FC",
  },
  convTimeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  convTime: {
    fontSize: 11.5,
  },
  convTitle: {
    fontSize: 15.5,
    fontWeight: "700",
    marginBottom: 5,
  },
  convPreview: {
    fontSize: 13,
    lineHeight: 19,
    marginBottom: 12,
  },
  convFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  convMeta: {
    fontSize: 11.5,
    fontWeight: "600",
  },
  resumeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  resumeText: {
    fontSize: 12,
    fontWeight: "700",
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: "700",
    marginBottom: 4,
  },
  emptySub: {
    fontSize: 13,
  },
});

