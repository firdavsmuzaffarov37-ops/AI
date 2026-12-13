import React, { useEffect, useRef, useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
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
  History,
  MessageSquare,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
} from "lucide-react-native";
import MessageBubble from "../components/MessageBubble";
import TypingIndicator from "../components/TypingIndicator";
import PromptBar from "../components/PromptBar";
import { AI_BRAINS } from "../data/aiEngine";
import { useTheme } from "../context/ThemeContext";
import { useAppData } from "../context/AppDataContext";
import { useLanguage } from "../context/LanguageContext";

const FOLLOW_UPS_BY_LANG = {
  uz: [
    "Asosiy xulosalar",
    "Harakatlar rejasi tuzish",
    "3 ta kreativ variant",
  ],
  ru: [
    "Главные выводы",
    "Составить план действий",
    "3 креативных варианта",
  ],
  en: [
    "Summarize key takeaways",
    "Turn this into an action plan",
    "Give me 3 creative alternatives",
  ],
};

export default function ChatScreen({ navigation }) {
  const { width } = useWindowDimensions();
  const isMobile = width < 768;

  const { theme, isDark } = useTheme();
  const { t, language } = useLanguage();
  const {
    filteredConversations,
    activeConversation,
    activeConversationId,
    setActiveConversationId,
    searchQuery,
    setSearchQuery,
    createConversation,
    sendMessage,
    deleteConversation,
    isTyping,
    addNote,
    aiSettings,
    updateAiSettings,
    showToast,
  } = useAppData();

  const [input, setInput] = useState("");
  const [historyOpen, setHistoryOpen] = useState(false);
  const [puterActive, setPuterActive] = useState(() =>
    typeof window !== "undefined" && window.puter?.auth?.isSignedIn
      ? !!window.puter.auth.isSignedIn()
      : false
  );
  const scrollRef = useRef(null);

  const activeBrain = aiSettings?.brain || "auto";
  const activeBrainObj = AI_BRAINS.find((b) => b.id === activeBrain) || AI_BRAINS[0];

  const handleActivateMultiBrain = async () => {
    if (typeof window !== "undefined" && window.puter?.auth?.signIn) {
      try {
        await window.puter.auth.signIn();
        const ok = window.puter?.auth?.isSignedIn ? !!window.puter.auth.isSignedIn() : true;
        setPuterActive(ok);
        if (ok) {
          updateAiSettings({ provider: "puter" });
          showToast("ChatGPT, Gemini, Claude va Grok faollashtirildi!", "success");
        }
      } catch {
        showToast("Brauzer pop-up oynasiga ruxsat bering yoki AI Sozlamalaridan API kalit kiriting", "error");
      }
    } else {
      showToast("AI bulut moduli yuklanmoqda, biroz kuting...");
    }
  };

  const followUps = FOLLOW_UPS_BY_LANG[language] || FOLLOW_UPS_BY_LANG.uz;

  useEffect(() => {
    setTimeout(() => {
      scrollRef.current?.scrollToEnd({ animated: true });
    }, 120);
  }, [(activeConversation?.messages || []).length, isTyping]);

  const handleSend = (text, imagePayload = null) => {
    const clean = (text || "").trim();
    if (!clean && !imagePayload) return;
    setInput("");
    sendMessage(clean, activeConversation?.id, language, imagePayload);
  };

  const handleSaveToNotes = (message) => {
    addNote({
      title: activeConversation?.title || (language === "uz" ? "AI Xulosa" : "Saved AI Insight"),
      content: message.text.replace(/\*\*/g, ""),
      tag: "Ideas",
      accent: "#6366F1",
    });
  };

  const renderHistoryList = (closeOnSelect = false) => (
    <View style={styles.historyPanelInner}>
      <View style={styles.historyHeader}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 7 }}>
          <History size={16} color="#A78BFA" />
          <Text style={[styles.historyTitle, { color: theme.text }]}>
            {language === "uz"
              ? "Suhbatlar tarixi"
              : language === "ru"
              ? "История чатов"
              : "Conversations"}
          </Text>
        </View>

        <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
          <Pressable
            onPress={() => {
              createConversation(null, language);
              if (closeOnSelect) setHistoryOpen(false);
            }}
            accessibilityLabel="New conversation"
            style={[
              styles.historyNewBtn,
              { backgroundColor: "rgba(124, 58, 237, 0.22)", borderColor: theme.glassBorderStrong },
            ]}
          >
            <Plus size={15} color={isDark ? "#E0E7FF" : theme.accent} />
          </Pressable>
        </View>
      </View>

      <View
        style={[
          styles.historySearch,
          { backgroundColor: theme.inputBg, borderColor: theme.glassBorder },
        ]}
      >
        <Search size={14} color={theme.textMuted} />
        <TextInput
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder={t.searchChats || "Search conversations..."}
          placeholderTextColor={theme.textMuted}
          style={[styles.historySearchInput, { color: theme.text }]}
        />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} style={{ flex: 1 }}>
        {filteredConversations.map((conv) => {
          const selected = conv.id === activeConversationId;
          return (
            <Pressable
              key={conv.id}
              onPress={() => {
                setActiveConversationId(conv.id);
                if (closeOnSelect) setHistoryOpen(false);
              }}
              style={[
                styles.historyItem,
                {
                  backgroundColor: selected
                    ? isDark
                      ? "rgba(124, 58, 237, 0.22)"
                      : "rgba(99, 102, 241, 0.14)"
                    : "transparent",
                  borderColor: selected ? theme.glassBorderStrong : "transparent",
                },
              ]}
            >
              <MessageSquare
                size={15}
                color={selected ? "#A78BFA" : theme.textMuted}
              />
              <View style={{ flex: 1 }}>
                <Text
                  style={[
                    styles.historyItemTitle,
                    { color: selected ? theme.text : theme.textSecondary },
                  ]}
                  numberOfLines={1}
                >
                  {conv.title}
                </Text>
                <Text style={[styles.historyItemMeta, { color: theme.textMuted }]}>
                  {conv.updatedAt || "Just now"} · {Array.isArray(conv.messages) ? conv.messages.length : 0} msgs
                </Text>
              </View>
              <Pressable
                onPress={() => deleteConversation(conv.id)}
                accessibilityLabel="Delete conversation"
                style={{ padding: 4 }}
              >
                <Trash2 size={14} color={theme.textMuted} />
              </Pressable>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View style={styles.chatMainContainer}>
        {/* Active Chat Workspace */}
        <View style={styles.chatMain}>
          {/* Chat Top Bar */}
          <View
            style={[
              styles.topBar,
              {
                backgroundColor: theme.glass,
                borderColor: theme.glassBorder,
                ...(Platform.OS === "web" ? { backdropFilter: "blur(20px)" } : {}),
              },
            ]}
          >
            <View style={styles.topBarLeft}>
              <Pressable
                onPress={() => setHistoryOpen(true)}
                accessibilityLabel="Open conversation history"
                style={[
                  styles.iconBtn,
                  {
                    backgroundColor: theme.chipBg,
                    borderColor: theme.glassBorder,
                  },
                ]}
              >
                <History size={17} color={theme.textSecondary} />
              </Pressable>

              <View style={{ flex: 1 }}>
                <Text style={[styles.chatTitle, { color: theme.text }]} numberOfLines={1}>
                  {activeConversation?.title || "ORBYTE AI Chat"}
                </Text>
                <View style={styles.modelRow}>
                  <Sparkles size={11} color="#A78BFA" />
                  <Text style={[styles.modelText, { color: theme.textMuted }]} numberOfLines={1}>
                    {activeBrainObj.icon} {activeBrainObj.label} · {activeBrainObj.desc}
                  </Text>
                </View>
              </View>
            </View>

            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              {Platform.OS === "web" && !puterActive && !aiSettings?.apiKey && (
                <Pressable
                  onPress={handleActivateMultiBrain}
                  style={{
                    paddingHorizontal: 11,
                    paddingVertical: 7,
                    borderRadius: 12,
                    backgroundColor: "rgba(99, 102, 241, 0.22)",
                    borderWidth: 1,
                    borderColor: "#818CF8",
                  }}
                >
                  <Text style={{ color: "#E0E7FF", fontSize: 11.5, fontWeight: "700" }}>
                    ⚡ 4x AI yoqish
                  </Text>
                </Pressable>
              )}

              <Pressable onPress={() => createConversation(null, language)}>
                <LinearGradient
                  colors={theme.primaryGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.newBtn}
                >
                  <Plus size={15} color="#FFFFFF" />
                  {!isMobile && <Text style={styles.newBtnText}>{t.newChat || "New Chat"}</Text>}
                </LinearGradient>
              </Pressable>
            </View>
          </View>

          {/* 4-Brain Switcher Bar (Auto / ChatGPT / Gemini / Claude / Grok) */}
          <View style={{ paddingHorizontal: isMobile ? 10 : 18, paddingTop: 8, paddingBottom: 4 }}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ flexDirection: "row", gap: 7, alignItems: "center" }}
            >
              {AI_BRAINS.map((b) => {
                const selected = activeBrain === b.id;
                return (
                  <Pressable
                    key={b.id}
                    onPress={() => updateAiSettings({ brain: b.id, model: b.label })}
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 5,
                      paddingHorizontal: 11,
                      paddingVertical: 5,
                      borderRadius: 999,
                      borderWidth: 1,
                      backgroundColor: selected
                        ? "rgba(124, 58, 237, 0.34)"
                        : theme.glass,
                      borderColor: selected ? "#A78BFA" : theme.glassBorder,
                    }}
                  >
                    <Text style={{ fontSize: 11 }}>{b.icon}</Text>
                    <Text
                      style={{
                        fontSize: 11.5,
                        fontWeight: "700",
                        color: selected ? "#FFFFFF" : theme.textSecondary,
                      }}
                    >
                      {b.short}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>

          {/* Messages List */}
          <ScrollView
            ref={scrollRef}
            style={styles.messagesScroll}
            contentContainerStyle={[
              styles.messagesContent,
              { paddingHorizontal: isMobile ? 14 : 26 },
            ]}
            showsVerticalScrollIndicator={false}
          >
            {(Array.isArray(activeConversation?.messages) ? activeConversation.messages : []).map((msg, idx) => (
              <MessageBubble
                key={msg?.id || `msg-${idx}`}
                message={msg}
                onSaveToNotes={handleSaveToNotes}
              />
            ))}

            {isTyping && <TypingIndicator label={t.thinking || "ORBYTE AI o'ylamoqda..."} />}
          </ScrollView>

          {/* Quick Follow-ups + Prompt Composer */}
          <View style={[styles.composerArea, { paddingHorizontal: isMobile ? 12 : 24 }]}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.followUps}
            >
              {followUps.map((item, idx) => (
                <Pressable
                  key={idx}
                  onPress={() => handleSend(item)}
                  style={[
                    styles.followChip,
                    { backgroundColor: theme.glass, borderColor: theme.glassBorder },
                  ]}
                >
                  <Text style={[styles.followText, { color: theme.textSecondary }]}>
                    {item}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>

            <PromptBar
              value={input}
              onChangeText={setInput}
              onSubmit={handleSend}
              showQuickModes={false}
              placeholder={t.typeMessage || "Message ORBYTE AI or tap mic to speak..."}
            />
          </View>
        </View>
      </View>

      {/* Mobile / Tablet History Drawer Modal */}
      <Modal
        visible={historyOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setHistoryOpen(false)}
      >
        <Pressable style={styles.modalBg} onPress={() => setHistoryOpen(false)}>
          <Pressable
            onPress={(e) => e.stopPropagation()}
            style={[
              styles.modalDrawer,
              {
                backgroundColor: isDark ? "#0C112B" : "#FFFFFF",
                borderColor: theme.glassBorderStrong,
              },
            ]}
          >
            <Pressable
              onPress={() => setHistoryOpen(false)}
              style={[styles.modalClose, { backgroundColor: theme.chipBg }]}
            >
              <X size={16} color={theme.textSecondary} />
            </Pressable>
            {renderHistoryList(true)}
          </Pressable>
        </Pressable>
      </Modal>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  chatMainContainer: {
    flex: 1,
    padding: 14,
  },
  splitRow: {
    flex: 1,
    flexDirection: "row",
    gap: 14,
    padding: 14,
  },
  sideHistory: {
    width: 274,
    borderRadius: 24,
    borderWidth: 1,
    padding: 14,
  },
  historyPanelInner: {
    flex: 1,
  },
  historyHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  historyTitle: {
    fontSize: 16,
    fontWeight: "800",
  },
  historyNewBtn: {
    width: 32,
    height: 32,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  historySearch: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    paddingHorizontal: 10,
    height: 36,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 12,
  },
  historySearchInput: {
    flex: 1,
    fontSize: 12.5,
  },
  historyItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 10,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 6,
  },
  historyItemTitle: {
    fontSize: 13,
    fontWeight: "700",
  },
  historyItemMeta: {
    fontSize: 11,
    marginTop: 2,
  },
  chatMain: {
    flex: 1,
    justifyContent: "space-between",
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 20,
    borderWidth: 1,
    marginBottom: 10,
    gap: 10,
  },
  topBarLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flex: 1,
  },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  chatTitle: {
    fontSize: 16,
    fontWeight: "800",
  },
  modelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginTop: 2,
  },
  modelText: {
    fontSize: 11.5,
    fontWeight: "500",
  },
  newBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 999,
  },
  newBtnText: {
    color: "#FFFFFF",
    fontSize: 12.5,
    fontWeight: "700",
  },
  messagesScroll: {
    flex: 1,
  },
  messagesContent: {
    paddingTop: 12,
    paddingBottom: 18,
    maxWidth: 880,
    width: "100%",
    alignSelf: "center",
  },
  composerArea: {
    paddingTop: 6,
    paddingBottom: 6,
    maxWidth: 880,
    width: "100%",
    alignSelf: "center",
  },
  followUps: {
    gap: 8,
    paddingBottom: 10,
  },
  followChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  followText: {
    fontSize: 12,
    fontWeight: "600",
  },
  modalBg: {
    flex: 1,
    backgroundColor: "rgba(3, 6, 18, 0.72)",
    justifyContent: "center",
    padding: 18,
  },
  modalDrawer: {
    height: "78%",
    borderRadius: 26,
    borderWidth: 1,
    padding: 18,
  },
  modalClose: {
    position: "absolute",
    right: 14,
    top: 14,
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 10,
  },
});
