import React, { useEffect, useState } from "react";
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
import * as Clipboard from "expo-clipboard";
import {
  ArrowLeftRight,
  Copy,
  Languages,
  Sparkles,
} from "lucide-react-native";
import GlassCard from "../components/GlassCard";
import { LANGUAGES } from "../data/sampleData";
import { getCurrentTimestamp, translateText } from "../data/aiEngine";
import { useTheme } from "../context/ThemeContext";
import { useAppData } from "../context/AppDataContext";
import { useLanguage } from "../context/LanguageContext";

const FORMALITIES = ["Casual", "Balanced", "Formal"];
const QUICK_PHRASES = [
  "Assalomu alaykum, bugun sizga qanday yordam bera olaman?",
  "Faqat gapiring, men siz uchun qaydlar yozib boraman.",
  "Здравствуйте! Чем я могу помочь вам сегодня?",
  "Hello, how can I help you today?",
  "Sun'iy intellekt kelajagini birgalikda quramiz.",
];

export default function TranslatorScreen({ route }) {
  const { width } = useWindowDimensions();
  const isMobile = width < 768;

  const { theme } = useTheme();
  const { translations, addTranslation, showToast } = useAppData();
  const { t } = useLanguage();

  const [sourceLang, setSourceLang] = useState("uz");
  const [targetLang, setTargetLang] = useState("ru");
  const [formality, setFormality] = useState("Balanced");
  const [sourceText, setSourceText] = useState(
    route?.params?.initialText || "Assalomu alaykum, bugun sizga qanday yordam bera olaman?"
  );
  const [result, setResult] = useState(() =>
    translateText({
      text: route?.params?.initialText || "Assalomu alaykum, bugun sizga qanday yordam bera olaman?",
      targetLang: "ru",
      formality: "Balanced",
    })
  );

  useEffect(() => {
    if (route?.params?.initialText) {
      setSourceText(route.params.initialText);
    }
  }, [route?.params?.initialText]);

  useEffect(() => {
    const next = translateText({ text: sourceText, targetLang, formality });
    setResult(next);
  }, [sourceText, targetLang, formality]);

  const handleSwap = () => {
    const nextSource = targetLang;
    const nextTarget = sourceLang;
    setSourceLang(nextSource);
    setTargetLang(nextTarget);
    if (result.translated) {
      setSourceText(result.translated);
    }
  };

  const handleSaveToHistory = () => {
    if (!sourceText.trim() || !result.translated) return;
    addTranslation({
      id: `tr-${Date.now()}`,
      sourceLang,
      targetLang,
      sourceText: sourceText.trim(),
      translatedText: result.translated,
      timestamp: `Today, ${getCurrentTimestamp()}`,
    });
    showToast("Saved translation to history", "success");
  };

  const handleCopy = async () => {
    if (!result.translated) return;
    await Clipboard.setStringAsync(result.translated);
    showToast("Translation copied", "success");
  };

  const getLangName = (code) => LANGUAGES.find((l) => l.code === code)?.name || code.toUpperCase();

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[styles.content, { paddingHorizontal: isMobile ? 16 : 30 }]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <View style={styles.badge}>
          <Languages size={13} color="#A78BFA" />
          <Text style={styles.badgeText}>NEURAL MULTILINGUAL ENGINE</Text>
        </View>
        <Text style={[styles.title, { color: theme.text }]}>{t.translatorTitle}</Text>
        <Text style={[styles.subtitle, { color: theme.textMuted }]}>
          {t.translatorSub}
        </Text>
      </View>

      {/* Language Selector Bar */}
      <GlassCard strong padding={16} radius={22} style={{ marginBottom: 16 }}>
        <View style={styles.langSelectorBlock}>
          <Text style={[styles.miniLabel, { color: theme.textMuted }]}>{t.fromLang}</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.langRow}>
            {LANGUAGES.map((lang) => {
              const active = sourceLang === lang.code;
              return (
                <Pressable
                  key={`s-${lang.code}`}
                  onPress={() => setSourceLang(lang.code)}
                  style={[
                    styles.langPill,
                    {
                      backgroundColor: active ? "rgba(99, 102, 241, 0.28)" : theme.chipBg,
                      borderColor: active ? "#818CF8" : theme.glassBorder,
                    },
                  ]}
                >
                  <Text style={[styles.langPillText, { color: active ? "#FFFFFF" : theme.textSecondary }]}>
                    {lang.name}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        <View style={styles.swapCenter}>
          <Pressable onPress={handleSwap} style={[styles.swapBtn, { backgroundColor: "rgba(124, 58, 237, 0.25)", borderColor: theme.glassBorderStrong }]}>
            <ArrowLeftRight size={16} color="#C4B5FD" />
            <Text style={styles.swapText}>
              {getLangName(sourceLang)} → {getLangName(targetLang)}
            </Text>
          </Pressable>

          <View style={styles.formalityRow}>
            {FORMALITIES.map((f) => {
              const active = formality === f;
              return (
                <Pressable
                  key={f}
                  onPress={() => setFormality(f)}
                  style={[
                    styles.formalityPill,
                    {
                      backgroundColor: active ? "rgba(59, 130, 246, 0.26)" : theme.chipBg,
                      borderColor: active ? "#60A5FA" : theme.glassBorder,
                    },
                  ]}
                >
                  <Text style={{ fontSize: 11.5, fontWeight: "700", color: active ? "#FFFFFF" : theme.textSecondary }}>
                    {f}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styles.langSelectorBlock}>
          <Text style={[styles.miniLabel, { color: theme.textMuted }]}>{t.toLang}</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.langRow}>
            {LANGUAGES.map((lang) => {
              const active = targetLang === lang.code;
              return (
                <Pressable
                  key={`t-${lang.code}`}
                  onPress={() => setTargetLang(lang.code)}
                  style={[
                    styles.langPill,
                    {
                      backgroundColor: active ? "rgba(168, 85, 247, 0.28)" : theme.chipBg,
                      borderColor: active ? "#C084FC" : theme.glassBorder,
                    },
                  ]}
                >
                  <Text style={[styles.langPillText, { color: active ? "#FFFFFF" : theme.textSecondary }]}>
                    {lang.name} ({lang.native})
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      </GlassCard>

      {/* Dual Translation Panes */}
      <View style={[styles.panesRow, isMobile && { flexDirection: "column" }]}>
        <GlassCard padding={18} radius={22} style={{ flex: 1 }}>
          <Text style={[styles.paneLabel, { color: theme.textMuted }]}>
            {getLangName(sourceLang)} · Source
          </Text>
          <TextInput
            value={sourceText}
            onChangeText={setSourceText}
            placeholder={t.sourceText}
            placeholderTextColor={theme.textMuted}
            multiline
            style={[styles.paneInput, { color: theme.text }]}
          />

          <View style={styles.quickPhraseWrap}>
            {QUICK_PHRASES.map((p, idx) => (
              <Pressable
                key={idx}
                onPress={() => setSourceText(p)}
                style={[styles.phraseChip, { backgroundColor: theme.chipBg, borderColor: theme.glassBorder }]}
              >
                <Text style={[styles.phraseText, { color: theme.textSecondary }]} numberOfLines={1}>
                  {p}
                </Text>
              </Pressable>
            ))}
          </View>
        </GlassCard>

        <GlassCard highlight padding={18} radius={22} style={{ flex: 1 }}>
          <View style={styles.paneHeaderRow}>
            <Text style={[styles.paneLabel, { color: "#C4B5FD" }]}>
              {getLangName(targetLang)} · Translation
            </Text>
            <View style={styles.confBadge}>
              <Text style={styles.confText}>{result.confidence}</Text>
            </View>
          </View>

          <Text style={[styles.translatedOutput, { color: theme.text }]}>
            {result.translated || t.translationResult}
          </Text>

          {!!result.note && (
            <View style={[styles.nuanceBox, { backgroundColor: theme.chipBg, borderColor: theme.glassBorder }]}>
              <Sparkles size={13} color="#A78BFA" />
              <Text style={[styles.nuanceText, { color: theme.textSecondary }]}>
                {result.note}
              </Text>
            </View>
          )}

          <View style={styles.paneFooter}>
            <Pressable onPress={handleCopy} style={[styles.actionBtn, { backgroundColor: theme.chipBg, borderColor: theme.glassBorder }]}>
              <Copy size={14} color={theme.textSecondary} />
              <Text style={[styles.actionBtnText, { color: theme.textSecondary }]}>{t.copy}</Text>
            </Pressable>

            <Pressable onPress={handleSaveToHistory}>
              <LinearGradient colors={theme.primaryGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.saveHistBtn}>
                <Text style={styles.saveHistText}>{t.saveTranslation}</Text>
              </LinearGradient>
            </Pressable>
          </View>
        </GlassCard>
      </View>

      {/* Translation History */}
      <Text style={[styles.histTitle, { color: theme.text }]}>{t.recentTranslations}</Text>
      <View style={styles.histList}>
        {translations.map((item) => (
          <GlassCard key={item.id} padding={14} radius={18} style={{ marginBottom: 10 }}>
            <View style={styles.histTop}>
              <Text style={styles.histLangs}>
                {item.sourceLang.toUpperCase()} → {item.targetLang.toUpperCase()}
              </Text>
              <Text style={[styles.histTime, { color: theme.textMuted }]}>{item.timestamp}</Text>
            </View>
            <Text style={[styles.histSrc, { color: theme.textMuted }]}>{item.sourceText}</Text>
            <Text style={[styles.histDst, { color: theme.text }]}>{item.translatedText}</Text>
          </GlassCard>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  content: {
    paddingTop: 20,
    paddingBottom: 40,
    maxWidth: 1080,
    width: "100%",
    alignSelf: "center",
  },
  header: { marginBottom: 18 },
  badge: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 8 },
  badgeText: { fontSize: 11, fontWeight: "800", color: "#A78BFA", letterSpacing: 1 },
  title: { fontSize: 28, fontWeight: "800", letterSpacing: -0.5 },
  subtitle: { fontSize: 14, marginTop: 4 },
  langSelectorBlock: { marginBottom: 8 },
  miniLabel: { fontSize: 11, fontWeight: "700", textTransform: "uppercase", marginBottom: 6 },
  langRow: { gap: 7 },
  langPill: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, borderWidth: 1 },
  langPillText: { fontSize: 12.5, fontWeight: "600" },
  swapCenter: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    marginVertical: 10,
  },
  swapBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
  swapText: { color: "#E0E7FF", fontSize: 12.5, fontWeight: "700" },
  formalityRow: { flexDirection: "row", gap: 6 },
  formalityPill: { paddingHorizontal: 11, paddingVertical: 6, borderRadius: 999, borderWidth: 1 },
  panesRow: { flexDirection: "row", gap: 16, marginBottom: 24 },
  paneHeaderRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  paneLabel: { fontSize: 12, fontWeight: "800", textTransform: "uppercase", letterSpacing: 0.7, marginBottom: 10 },
  confBadge: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
    backgroundColor: "rgba(16, 185, 129, 0.2)",
  },
  confText: { color: "#34D399", fontSize: 11, fontWeight: "800" },
  paneInput: { minHeight: 130, fontSize: 16, lineHeight: 24, textAlignVertical: "top" },
  quickPhraseWrap: { flexDirection: "row", flexWrap: "wrap", gap: 7, marginTop: 12 },
  phraseChip: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999, borderWidth: 1, maxWidth: "100%" },
  phraseText: { fontSize: 11.5 },
  translatedOutput: { minHeight: 110, fontSize: 17, fontWeight: "600", lineHeight: 26, marginBottom: 12 },
  nuanceBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 14,
  },
  nuanceText: { flex: 1, fontSize: 12 },
  paneFooter: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  actionBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
  actionBtnText: { fontSize: 12.5, fontWeight: "700" },
  saveHistBtn: { paddingHorizontal: 16, paddingVertical: 9, borderRadius: 999 },
  saveHistText: { color: "#FFFFFF", fontSize: 12.5, fontWeight: "700" },
  histTitle: { fontSize: 18, fontWeight: "800", marginBottom: 12 },
  histList: {},
  histTop: { flexDirection: "row", justifyContent: "space-between", marginBottom: 6 },
  histLangs: { color: "#A78BFA", fontSize: 11.5, fontWeight: "800" },
  histTime: { fontSize: 11.5 },
  histSrc: { fontSize: 13, marginBottom: 4 },
  histDst: { fontSize: 14.5, fontWeight: "700" },
});

