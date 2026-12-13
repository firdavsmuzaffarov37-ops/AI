import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  GALLERY_ARTWORKS,
  INITIAL_CONVERSATIONS,
  INITIAL_NOTES,
  INITIAL_RESEARCH_REPORTS,
} from "../data/sampleData";
import { generateChatReply, generateChatReplyAsync, getCurrentTimestamp } from "../data/aiEngine";
import { useAuth } from "./AuthContext";

const getUserStorageKey = (userId) => `@orbyte_ai_workspace_${userId || "guest"}_v2`;

const DEFAULT_AI_SETTINGS = {
  model: "ChatGPT + Gemini + Claude + Grok",
  brain: "auto",
  provider: "orbyte-multi",
  apiKey: "",
  modelName: "gpt-4o-mini",
  voiceAssistant: true,
  autoSummarizeNotes: true,
  streamResponses: true,
  creativity: "Balanced",
  notifications: true,
};

function buildFreshUserWorkspace(userName = "", currentLang = "uz") {
  const convId = `conv-${Date.now()}`;
  const displayName = userName ? userName.split(" ")[0] : "";
  const welcomeText =
    currentLang === "uz"
      ? `Assalomu alaykum${displayName ? ", " + displayName : ""}! Men **ORBYTE AI** shaxsiy intellektual yordamchingizman. Menga xohlagan savolingizni berishingiz mumkin — dasturlash, tahlil, yozuvchilik yoki hisob-kitob bo'yicha yordam beraman.`
      : currentLang === "ru"
      ? `Здравствуйте${displayName ? ", " + displayName : ""}! Я **ORBYTE AI**. Задайте мне любой вопрос — от кода и математики до глубокого анализа.`
      : `Hello${displayName ? " " + displayName : ""}! I'm **ORBYTE AI**, your personal intelligence assistant. How can I help you today?`;

  return {
    conversations: [
      {
        id: convId,
        title: currentLang === "uz" ? "Yangi suhbat" : currentLang === "ru" ? "Новый чат" : "New Conversation",
        category: "AI Chat",
        updatedAt: "Just now",
        messages: [
          {
            id: `msg-welcome-${Date.now()}`,
            role: "assistant",
            text: welcomeText,
            timestamp: getCurrentTimestamp(),
          },
        ],
      },
    ],
    notes: [],
    reports: [],
    translations: [],
    writerDrafts: [],
    aiSettings: DEFAULT_AI_SETTINGS,
  };
}

const AppDataContext = createContext(null);

export function AppDataProvider({ children }) {
  const { user, isAuthenticated } = useAuth();
  const activeUserId = isAuthenticated && user?.id ? user.id : null;

  const [conversations, setConversations] = useState([]);
  const [activeConversationId, setActiveConversationId] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [notes, setNotes] = useState([]);
  const [reports, setReports] = useState([]);
  const [images, setImages] = useState(GALLERY_ARTWORKS);
  const [translations, setTranslations] = useState([]);
  const [writerDrafts, setWriterDrafts] = useState([]);
  const [aiSettings, setAiSettings] = useState(DEFAULT_AI_SETTINGS);
  const [isTyping, setIsTyping] = useState(false);
  const [toast, setToast] = useState(null);
  const toastTimeout = useRef(null);
  const [loadedUserId, setLoadedUserId] = useState(null);

  // Load user-specific workspace data whenever activeUserId changes
  useEffect(() => {
    if (!activeUserId) {
      // User logged out: clear in-memory state so no previous user's private data is visible
      setConversations([]);
      setActiveConversationId(null);
      setNotes([]);
      setReports([]);
      setTranslations([]);
      setWriterDrafts([]);
      setLoadedUserId(null);
      return;
    }

    const storageKey = getUserStorageKey(activeUserId);
    let cancelled = false;

    AsyncStorage.getItem(storageKey)
      .then((raw) => {
        if (cancelled) return;
        if (raw) {
          const parsed = JSON.parse(raw);
          const loadedConvs = parsed.conversations?.length ? parsed.conversations : [];
          setConversations(loadedConvs);
          setActiveConversationId(loadedConvs[0]?.id || null);
          setNotes(parsed.notes || []);
          setReports(parsed.reports || []);
          setTranslations(parsed.translations || []);
          setWriterDrafts(parsed.writerDrafts || []);
          if (parsed.aiSettings) setAiSettings({ ...DEFAULT_AI_SETTINGS, ...parsed.aiSettings });
        } else {
          // Brand new user or first login (e.g. Ali logging in independently from Firdavs)
          const fresh = buildFreshUserWorkspace(user?.fullName || user?.username, "uz");
          setConversations(fresh.conversations);
          setActiveConversationId(fresh.conversations[0].id);
          setNotes(fresh.notes);
          setReports(fresh.reports);
          setTranslations(fresh.translations);
          setWriterDrafts(fresh.writerDrafts);
          setAiSettings(fresh.aiSettings);
        }
        setLoadedUserId(activeUserId);
      })
      .catch(() => {
        if (cancelled) return;
        const fresh = buildFreshUserWorkspace(user?.fullName || user?.username, "uz");
        setConversations(fresh.conversations);
        setActiveConversationId(fresh.conversations[0].id);
        setLoadedUserId(activeUserId);
      });

    return () => {
      cancelled = true;
    };
  }, [activeUserId]);

  // Save workspace data isolated strictly per user
  useEffect(() => {
    if (!activeUserId || loadedUserId !== activeUserId) return;
    const storageKey = getUserStorageKey(activeUserId);
    const payload = {
      conversations,
      notes,
      reports,
      translations,
      writerDrafts,
      aiSettings,
    };
    AsyncStorage.setItem(storageKey, JSON.stringify(payload)).catch(() => {});
  }, [activeUserId, loadedUserId, conversations, notes, reports, translations, writerDrafts, aiSettings]);

  const showToast = useCallback((message, type = "info") => {
    if (toastTimeout.current) clearTimeout(toastTimeout.current);
    setToast({ id: Date.now(), message, type });
    toastTimeout.current = setTimeout(() => {
      setToast(null);
    }, 2800);
  }, []);

  const createConversation = useCallback((initialPrompt = null, currentLang = "uz") => {
    const id = `conv-${Date.now()}`;
    const welcomeText =
      currentLang === "uz"
        ? "Assalomu alaykum! Men **ORBYTE AI** yordamchingizman. Menga xohlagan savolingizni bering — dasturlash, strategiya, chuqur tahlil, matnlar yozish yoki istalgan mavzuda yordam bera olaman."
        : currentLang === "ru"
        ? "Здравствуйте! Я **ORBYTE AI**. Задайте мне любой вопрос — от кода и архитектуры до глубокого анализа, текстов и генерации идей."
        : "Hello! I'm **ORBYTE AI**. Ask me anything — from strategy and code architecture to deep synthesis, writing, or creative brainstorming.";

    const newConv = {
      id,
      title: initialPrompt
        ? initialPrompt.trim().slice(0, 42) + (initialPrompt.trim().length > 42 ? "…" : "")
        : currentLang === "uz"
        ? "Yangi suhbat"
        : currentLang === "ru"
        ? "Новый чат"
        : "New Conversation",
      category: "AI Chat",
      updatedAt: "Just now",
      messages: [
        {
          id: `m-welcome-${Date.now()}`,
          role: "assistant",
          text: welcomeText,
          timestamp: getCurrentTimestamp(),
        },
      ],
    };
    setConversations((prev) => [newConv, ...prev]);
    setActiveConversationId(id);
    return id;
  }, []);

  const sendMessage = useCallback(
    async (text, targetConvId = null, currentLang = "uz", attachedImage = null) => {
      const clean = (text || "").trim();
      if (!clean && !attachedImage) return null;

      const convId = targetConvId || activeConversationId || `conv-${Date.now()}`;
      setActiveConversationId(convId);

      const userMsg = {
        id: `m-u-${Date.now()}`,
        role: "user",
        text: clean || (currentLang === "uz" ? "Rasm yuklandi" : "Image uploaded"),
        image: attachedImage || null,
        timestamp: getCurrentTimestamp(),
      };

      let historyMessages = [userMsg];

      setConversations((prev) => {
        const safePrev = Array.isArray(prev) ? prev : [];
        const existsInPrev = safePrev.some((c) => c.id === convId);

        if (!existsInPrev) {
          const freshTitle = clean
            ? clean.slice(0, 40) + (clean.length > 40 ? "…" : "")
            : (currentLang === "uz" ? "Rasm tahlili" : "Image Analysis");
          const freshConv = {
            id: convId,
            title: freshTitle,
            category: "AI Chat",
            updatedAt: "Just now",
            messages: [userMsg],
          };
          historyMessages = [userMsg];
          return [freshConv, ...safePrev];
        }

        return safePrev.map((c) => {
          if (c.id !== convId) return c;
          const oldMsgs = Array.isArray(c.messages) ? c.messages : [];
          historyMessages = [...oldMsgs, userMsg];
          const isDefaultTitle =
            !c.title ||
            c.title === "New Conversation" ||
            c.title === "Yangi suhbat" ||
            c.title === "Новый чат";
          const updatedTitle = isDefaultTitle
            ? (clean ? clean.slice(0, 40) + (clean.length > 40 ? "…" : "") : (currentLang === "uz" ? "Rasm tahlili" : "Image Analysis"))
            : c.title;
          return {
            ...c,
            title: updatedTitle,
            updatedAt: "Just now",
            messages: historyMessages,
          };
        });
      });

      setIsTyping(true);
      try {
        const allUserMsgs = (Array.isArray(conversations) ? conversations : [])
          .flatMap((c) => (Array.isArray(c.messages) ? c.messages : []))
          .filter((m) => m && m.role === "user");

        const replyText = await generateChatReplyAsync({
          prompt: clean,
          image: attachedImage,
          history: historyMessages,
          allUserMessages: allUserMsgs,
          userName: user?.fullName || user?.username || "",
          aiSettings,
          currentLanguage: currentLang,
        });

        const aiMsg = {
          id: `m-a-${Date.now()}`,
          role: "assistant",
          text: replyText,
          timestamp: getCurrentTimestamp(),
        };

        setConversations((prev) => {
          const safePrev = Array.isArray(prev) ? prev : [];
          return safePrev.map((c) => {
            if (c.id !== convId) return c;
            const msgs = Array.isArray(c.messages) ? c.messages : [];
            return {
              ...c,
              updatedAt: "Just now",
              messages: [...msgs, aiMsg],
            };
          });
        });
      } catch (err) {
        const fallback = generateChatReply(clean, currentLang, null, attachedImage);
        const aiMsg = {
          id: `m-a-${Date.now()}`,
          role: "assistant",
          text: fallback,
          timestamp: getCurrentTimestamp(),
        };
        setConversations((prev) => {
          const safePrev = Array.isArray(prev) ? prev : [];
          return safePrev.map((c) => {
            if (c.id !== convId) return c;
            const msgs = Array.isArray(c.messages) ? c.messages : [];
            return {
              ...c,
              updatedAt: "Just now",
              messages: [...msgs, aiMsg],
            };
          });
        });
      } finally {
        setIsTyping(false);
      }

      return convId;
    },
    [activeConversationId, aiSettings, conversations, user]
  );

  const deleteConversation = useCallback(
    (id) => {
      setConversations((prev) => {
        const remaining = prev.filter((c) => c.id !== id);
        if (activeConversationId === id) {
          setActiveConversationId(remaining[0]?.id || null);
        }
        return remaining;
      });
      showToast("Conversation deleted");
    },
    [activeConversationId, showToast]
  );

  const addNote = useCallback(
    ({ title, content, tag = "Ideas", accent = "#7C3AED", aiSummary = null }) => {
      const note = {
        id: `note-${Date.now()}`,
        title: (title || "Untitled Smart Note").trim(),
        content: (content || "").trim(),
        tag,
        accent,
        pinned: false,
        updatedAt: `Today, ${getCurrentTimestamp()}`,
        aiSummary:
          aiSummary ||
          `AI Insight: Captured key points on "${(title || "your idea").slice(0, 42)}".`,
      };
      setNotes((prev) => [note, ...prev]);
      showToast("Saved to AI Notes", "success");
      return note;
    },
    [showToast]
  );

  const updateNote = useCallback(
    (id, updates) => {
      setNotes((prev) =>
        prev.map((n) =>
          n.id === id
            ? { ...n, ...updates, updatedAt: `Edited · ${getCurrentTimestamp()}` }
            : n
        )
      );
      showToast("Note updated", "success");
    },
    [showToast]
  );

  const deleteNote = useCallback(
    (id) => {
      setNotes((prev) => prev.filter((n) => n.id !== id));
      showToast("Note removed");
    },
    [showToast]
  );

  const togglePinNote = useCallback((id) => {
    setNotes((prev) =>
      prev.map((n) => (n.id === id ? { ...n, pinned: !n.pinned } : n))
    );
  }, []);

  const addReport = useCallback(
    (report) => {
      setReports((prev) => [report, ...prev]);
      showToast("Deep Research report ready", "success");
    },
    [showToast]
  );

  const addGeneratedImage = useCallback(
    (artwork) => {
      setImages((prev) => [artwork, ...prev]);
      showToast("Artwork generated in Vision HD", "success");
    },
    [showToast]
  );

  const toggleFavoriteImage = useCallback((id) => {
    setImages((prev) =>
      prev.map((img) => (img.id === id ? { ...img, favorite: !img.favorite } : img))
    );
  }, []);

  const addTranslation = useCallback((entry) => {
    setTranslations((prev) => [entry, ...prev.slice(0, 14)]);
  }, []);

  const saveWriterDraft = useCallback(
    (draft) => {
      setWriterDrafts((prev) => [draft, ...prev]);
      showToast("Draft saved to studio", "success");
    },
    [showToast]
  );

  const updateAiSettings = useCallback(
    (partial) => {
      setAiSettings((prev) => ({ ...prev, ...partial }));
      showToast("AI preferences updated", "success");
    },
    [showToast]
  );

  const activeConversation = useMemo(
    () => conversations.find((c) => c.id === activeConversationId) || conversations[0] || null,
    [conversations, activeConversationId]
  );

  const filteredConversations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return conversations;
    return conversations.filter(
      (c) =>
        (c.title || "").toLowerCase().includes(q) ||
        (c.category || "").toLowerCase().includes(q) ||
        (c.messages || []).some((m) => (m.text || "").toLowerCase().includes(q))
    );
  }, [conversations, searchQuery]);

  const value = useMemo(
    () => ({
      conversations,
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
      notes,
      addNote,
      updateNote,
      deleteNote,
      togglePinNote,
      reports,
      addReport,
      images,
      addGeneratedImage,
      toggleFavoriteImage,
      translations,
      addTranslation,
      writerDrafts,
      saveWriterDraft,
      aiSettings,
      updateAiSettings,
      toast,
      showToast,
    }),
    [
      conversations,
      filteredConversations,
      activeConversation,
      activeConversationId,
      searchQuery,
      createConversation,
      sendMessage,
      deleteConversation,
      isTyping,
      notes,
      addNote,
      updateNote,
      deleteNote,
      togglePinNote,
      reports,
      addReport,
      images,
      addGeneratedImage,
      toggleFavoriteImage,
      translations,
      addTranslation,
      writerDrafts,
      saveWriterDraft,
      aiSettings,
      updateAiSettings,
      toast,
      showToast,
    ]
  );

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>;
}

export function useAppData() {
  const ctx = useContext(AppDataContext);
  if (!ctx) {
    throw new Error("useAppData must be used inside AppDataProvider");
  }
  return ctx;
}

