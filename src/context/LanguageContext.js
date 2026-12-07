import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

const LANGUAGE_STORAGE_KEY = "@orbyte_ai_language_v1";

export const UI_TRANSLATIONS = {
  uz: {
    // Nav & Sidebar
    dashboard: "Dashboard",
    smartNotes: "Smart Qaydlar",
    aiAssistant: "AI Yordamchi",
    deepResearch: "Chuqur Tahlil",
    imageGen: "Rasm Generatsiya",
    aiWriter: "AI Yozuvchi",
    aiTranslator: "AI Tarjimon",
    profile: "Profil",
    aiSettings: "AI Sozlamalari",
    menu: "Menyu",
    general: "Umumiy",
    recentConversations: "Oxirgi suhbatlar",
    newChat: "Yangi suhbat",
    searchChats: "Suhbatlarni qidirish...",
    lightMode: "Kunduzgi rejim",
    darkMode: "Tungi rejim",
    proPlan: "Orbyte Pro",

    // Dashboard Hero
    heroTitle: "Faqat gapiring, men siz uchun qaydlar yozib boraman.",
    heroSubtitle: "Assalomu alaykum! Bugun sizga qanday yordam bera olaman? Fikringizni yozing yoki ovoz bilan ayting.",
    promptPlaceholder: "✦ Fikringizni yozing yoki ovoz bilan ayting...",
    robotBubble: "Salom! 👋\nYordam kerakmi?",
    aiNoteChip: "AI Qayd",
    deepResearchChip: "Chuqur Tahlil",
    makeImageChip: "Rasm yaratish",
    attachFile: "Biriktirish",
    studiosTitle: "AI Yordamchi Studiyalari",
    studiosSub: "Bitta zamonaviy ish maydonida birlashtirilgan 6 ta neyron studiya",
    launchStudio: "Studiyani ochish",

    // Features
    aiChatDesc: "Intellektual AI yordamchi bilan suhbatlashing.",
    deepResearchDesc: "Mavzularni chuqur o'rganing va batafsil hisobot oling.",
    imageGenDesc: "Matnli tavsifdan kreativ tasvirlar yarating.",
    notesDesc: "Muhim qaydlarni saqlang va avtomatik xulosalang.",
    writerDesc: "Maqolalar, tavsiflar va boshqa matnlar yarating.",
    translatorDesc: "O'zbek, Rus, Ingliz va boshqa tillar o'rtasida tarjima qiling.",

    // Chat
    messages: "xabar",
    thinking: "ORBYTE AI o'ylamoqda...",
    copy: "Nusxa olish",
    copied: "Nusxalandi",
    saveNote: "Qaydga saqlash",
    typeMessage: "ORBYTE AI ga yozing yoki mikrofonga gapiring...",

    // Translator
    translatorTitle: "AI Tarjimon",
    translatorSub: "O'zbek, Rus, Ingliz va 12+ jahon tillari o'rtasida neyron kontekstli tarjima.",
    fromLang: "Qaysi tildan",
    toLang: "Qaysi tilga",
    sourceText: "Tarjima qilinadigan matn...",
    translationResult: "Natija bu yerda chiqadi...",
    saveTranslation: "Tarjimani saqlash",
    recentTranslations: "Oxirgi tarjimalar",

    // Common
    language: "Til",
  },
  ru: {
    // Nav & Sidebar
    dashboard: "Дашборд",
    smartNotes: "Умные заметки",
    aiAssistant: "AI Ассистент",
    deepResearch: "Глубокий анализ",
    imageGen: "Генератор картинок",
    aiWriter: "AI Писатель",
    aiTranslator: "AI Переводчик",
    profile: "Профиль",
    aiSettings: "Настройки AI",
    menu: "Меню",
    general: "Общие",
    recentConversations: "Недавние чаты",
    newChat: "Новый чат",
    searchChats: "Поиск диалогов...",
    lightMode: "Светлая тема",
    darkMode: "Тёмная тема",
    proPlan: "Orbyte Pro",

    // Dashboard Hero
    heroTitle: "Просто говорите, я запишу заметки за вас.",
    heroSubtitle: "Здравствуйте! Чем я могу помочь вам сегодня? Напишите мысль или продиктуйте голосом.",
    promptPlaceholder: "✦ Напишите или продиктуйте вашу идею...",
    robotBubble: "Привет! 👋\nЧем помочь?",
    aiNoteChip: "AI Заметка",
    deepResearchChip: "Глубокий анализ",
    makeImageChip: "Создать картинку",
    attachFile: "Прикрепить",
    studiosTitle: "Студии AI Ассистента",
    studiosSub: "6 специализированных нейро-инструментов в одном рабочем пространстве",
    launchStudio: "Открыть студию",

    // Features
    aiChatDesc: "Общайтесь с умным персональным AI ассистентом.",
    deepResearchDesc: "Исследуйте темы и получайте подробные аналитические отчеты.",
    imageGenDesc: "Генерируйте визуальные концепты и арт из текста.",
    notesDesc: "Сохраняйте мысли с мгновенным AI-структурированием.",
    writerDesc: "Создавайте статьи, описания продуктов и письма.",
    translatorDesc: "Мгновенный перевод между узбекским, русским и английским языками.",

    // Chat
    messages: "сообщений",
    thinking: "ORBYTE AI думает...",
    copy: "Копировать",
    copied: "Скопировано",
    saveNote: "В заметки",
    typeMessage: "Напишите ORBYTE AI или нажмите микрофон...",

    // Translator
    translatorTitle: "AI Переводчик",
    translatorSub: "Контекстный перевод с учётом тональности на узбекский, русский, английский и 12+ языков.",
    fromLang: "С языка",
    toLang: "На язык",
    sourceText: "Введите текст для перевода...",
    translationResult: "Перевод появится здесь мгновенно...",
    saveTranslation: "Сохранить перевод",
    recentTranslations: "История переводов",

    // Common
    language: "Язык",
  },
  en: {
    // Nav & Sidebar
    dashboard: "Dashboard",
    smartNotes: "Smart Notes",
    aiAssistant: "AI Assistant",
    deepResearch: "Deep Research",
    imageGen: "Make an Image",
    aiWriter: "AI Writer",
    aiTranslator: "AI Translator",
    profile: "Profile",
    aiSettings: "AI Settings",
    menu: "Menu",
    general: "General",
    recentConversations: "Recent Conversations",
    newChat: "New Chat",
    searchChats: "Search chats...",
    lightMode: "Light Mode",
    darkMode: "Dark Mode",
    proPlan: "Orbyte Pro",

    // Dashboard Hero
    heroTitle: "Just speak, I'll take notes for you.",
    heroSubtitle: "Hello, how can I help you today? Speak or type your thoughts below.",
    promptPlaceholder: "✦ Speak or type your idea to begin...",
    robotBubble: "Hey there! 👋\nNeed a boost?",
    aiNoteChip: "AI Note",
    deepResearchChip: "Deep Research",
    makeImageChip: "Make an image",
    attachFile: "Attach file",
    studiosTitle: "AI Assistant Studios",
    studiosSub: "Six specialized neural tools unified in one workspace",
    launchStudio: "Launch studio",

    // Features
    aiChatDesc: "Chat with an intelligent AI assistant.",
    deepResearchDesc: "Research topics and generate detailed reports.",
    imageGenDesc: "Generate creative images from text prompts.",
    notesDesc: "Save and organize important notes.",
    writerDesc: "Generate articles, descriptions, and other content.",
    translatorDesc: "Translate between multiple languages.",

    // Chat
    messages: "messages",
    thinking: "ORBYTE AI is thinking...",
    copy: "Copy",
    copied: "Copied",
    saveNote: "Save Note",
    typeMessage: "Message ORBYTE AI or tap mic to speak...",

    // Translator
    translatorTitle: "AI Translator",
    translatorSub: "Context-aware translations with natural tone control across 12+ global languages.",
    fromLang: "From",
    toLang: "To",
    sourceText: "Type text to translate...",
    translationResult: "Translation will appear here instantly...",
    saveTranslation: "Save Translation",
    recentTranslations: "Recent Translations",

    // Common
    language: "Language",
  },
};

export const SUPPORTED_APP_LANGUAGES = [
  { code: "uz", name: "O'zbekcha", short: "UZ", flag: "🇺🇿" },
  { code: "ru", name: "Русский", short: "RU", flag: "🇷🇺" },
  { code: "en", name: "English", short: "EN", flag: "🇺🇸" },
];

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [currentLang, setCurrentLang] = useState("uz");

  useEffect(() => {
    AsyncStorage.getItem(LANGUAGE_STORAGE_KEY)
      .then((saved) => {
        if (saved && (saved === "uz" || saved === "ru" || saved === "en")) {
          setCurrentLang(saved);
        }
      })
      .catch(() => {});
  }, []);

  const setLanguage = (langCode) => {
    if (langCode === "uz" || langCode === "ru" || langCode === "en") {
      setCurrentLang(langCode);
      AsyncStorage.setItem(LANGUAGE_STORAGE_KEY, langCode).catch(() => {});
    }
  };

  const t = useMemo(() => {
    return UI_TRANSLATIONS[currentLang] || UI_TRANSLATIONS.uz;
  }, [currentLang]);

  const value = useMemo(
    () => ({
      currentLang,
      language: currentLang,
      setLanguage,
      t,
      supportedLanguages: SUPPORTED_APP_LANGUAGES,
    }),
    [currentLang, t]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return ctx;
}

