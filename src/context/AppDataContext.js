import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  GALLERY_ARTWORKS,
  INITIAL_CONVERSATIONS,
  INITIAL_NOTES,
  INITIAL_RESEARCH_REPORTS,
} from "../data/sampleData";
import { generateChatReply, generateChatReplyAsync, getCurrentTimestamp } from "../data/aiEngine";

const DATA_STORAGE_KEY = "@orbyte_ai_workspace_v1";

const DEFAULT_AI_SETTINGS = {
  model: "Orbyte Nova 4.0",
  provider: "orbyte-cloud",
  apiKey: "",
  modelName: "gpt-4o-mini",
  voiceAssistant: true,
  autoSummarizeNotes: true,
  streamResponses: true,
  creativity: "Balanced",
  notifications: true,
};

const AppDataContext = createContext(null);

export function AppDataProvider({ children }) {
  const [conversations, setConversations] = useState(INITIAL_CONVERSATIONS);
  const [activeConversationId, setActiveConversationId] = useState(INITIAL_CONVERSATIONS[0].id);
  const [searchQuery, setSearchQuery] = useState("");
  const [notes, setNotes] = useState(INITIAL_NOTES);
  const [reports, setReports] = useState(INITIAL_RESEARCH_REPORTS);
  const [images, setImages] = useState(GALLERY_ARTWORKS);
  const [translations, setTranslations] = useState([
    {
      id: "tr-1",
      sourceLang: "en",
      targetLang: "ja",
      sourceText: "Hello, how can I help you today?",
      translatedText: "こんにちは、今日はどのようなご用件でしょうか？",
      timestamp: "Today, 13:45",
    },
  ]);
  const [writerDrafts, setWriterDrafts] = useState([]);
  const [aiSettings, setAiSettings] = useState(DEFAULT_AI_SETTINGS);
  const [isTyping, setIsTyping] = useState(false);
  const [toast, setToast] = useState(null);
  const toastTimeout = useRef(null);

  useEffect(() => {
    AsyncStorage.getItem(DATA_STORAGE_KEY)
      .then((raw) => {
        if (!raw) return;
        const parsed = JSON.parse(raw);
        if (parsed.conversations?.length) {
          setConversations(parsed.conversations);
          setActiveConversationId(parsed.conversations[0].id);
        }
        if (parsed.notes?.length) setNotes(parsed.notes);
        if (parsed.reports?.length) setReports(parsed.reports);
        if (parsed.translations?.length) setTranslations(parsed.translations);
        if (parsed.aiSettings) setAiSettings({ ...DEFAULT_AI_SETTINGS, ...parsed.aiSettings });
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const payload = {
      conversations,
      notes,
      reports,
      translations,
      aiSettings,
    };
    AsyncStorage.setItem(DATA_STORAGE_KEY, JSON.stringify(payload)).catch(() => {});
  }, [conversations, notes, reports, translations, aiSettings]);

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

      let convId = targetConvId || activeConversationId;
      const exists = conversations.some((c) => c.id === convId);

      const userMsg = {
        id: `m-u-${Date.now()}`,
        role: "user",
        text: clean || (currentLang === "uz" ? "Rasm yuklandi" : "Image uploaded"),
        image: attachedImage || null,
        timestamp: getCurrentTimestamp(),
      };

      let historyMessages = [];

      if (!exists) {
        convId = `conv-${Date.now()}`;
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
        setConversations((prev) => [freshConv, ...prev]);
        setActiveConversationId(convId);
      } else {
        setConversations((prev) =>
          prev.map((c) => {
            if (c.id !== convId) return c;
            historyMessages = [...c.messages, userMsg];
            const isDefaultTitle =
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
          })
        );
      }

      setIsTyping(true);
      try {
        const replyText = await generateChatReplyAsync({
          prompt: clean,
          image: attachedImage,
          history: historyMessages,
          aiSettings,
          currentLanguage: currentLang,
        });

        const aiMsg = {
          id: `m-a-${Date.now()}`,
          role: "assistant",
          text: replyText,
          timestamp: getCurrentTimestamp(),
        };

        setConversations((prev) =>
          prev.map((c) =>
            c.id === convId
              ? { ...c, updatedAt: "Just now", messages: [...c.messages, aiMsg] }
              : c
          )
        );
      } catch (err) {
        const fallback = generateChatReply(clean, currentLang, null, attachedImage);
        const aiMsg = {
          id: `m-a-${Date.now()}`,
          role: "assistant",
          text: fallback,
          timestamp: getCurrentTimestamp(),
        };
        setConversations((prev) =>
          prev.map((c) =>
            c.id === convId
              ? { ...c, updatedAt: "Just now", messages: [...c.messages, aiMsg] }
              : c
          )
        );
      } finally {
        setIsTyping(false);
      }

      return convId;
    },
    [activeConversationId, conversations, aiSettings]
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
        c.title.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q) ||
        c.messages.some((m) => m.text.toLowerCase().includes(q))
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

