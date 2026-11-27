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
  BookmarkPlus,
  Copy,
  PenTool,
  RefreshCw,
  Sparkles,
} from "lucide-react-native";
import GlassCard from "../components/GlassCard";
import { generateWrittenContent } from "../data/aiEngine";
import { useTheme } from "../context/ThemeContext";
import { useAppData } from "../context/AppDataContext";

const CONTENT_TYPES = ["Article", "Product Description", "Marketing Copy", "Email", "Social Post"];
const TONES = ["Professional", "Visionary", "Casual", "Persuasive"];
const LENGTHS = ["Short", "Medium", "Detailed"];

export default function WriterScreen({ route }) {
  const { width } = useWindowDimensions();
  const isMobile = width < 768;

  const { theme, isDark } = useTheme();
  const { addNote, saveWriterDraft, showToast } = useAppData();

  const [topic, setTopic] = useState(
    route?.params?.initialTopic || "ORBYTE AI — Next-Generation Ambient Productivity Assistant"
  );
  const [contentType, setContentType] = useState("Article");
  const [tone, setTone] = useState("Visionary");
  const [length, setLength] = useState("Medium");
  const [isGenerating, setIsGenerating] = useState(false);
  const [output, setOutput] = useState(() =>
    generateWrittenContent({
      topic: route?.params?.initialTopic || "ORBYTE AI — Next-Generation Ambient Productivity Assistant",
      contentType: "Article",
      tone: "Visionary",
      length: "Medium",
    })
  );

  useEffect(() => {
    if (route?.params?.initialTopic) {
      setTopic(route.params.initialTopic);
      handleGenerate(route.params.initialTopic);
    }
  }, [route?.params?.initialTopic]);

  const handleGenerate = (customTopic = null) => {
    const clean = (customTopic ?? topic).trim();
    if (!clean) {
      showToast("Enter a topic or brief to write about");
      return;
    }
    setIsGenerating(true);
    setTimeout(() => {
      const text = generateWrittenContent({
        topic: clean,
        contentType,
        tone,
        length,
      });
      setOutput(text);
      saveWriterDraft({ id: `dr-${Date.now()}`, topic: clean, contentType, text });
      setIsGenerating(false);
    }, 650);
  };

  const handleCopy = async () => {
    await Clipboard.setStringAsync(output);
    showToast("Content copied to clipboard", "success");
  };

  const handleSaveNote = () => {
    addNote({
      title: `${contentType}: ${topic.slice(0, 38)}`,
      content: output.replace(/\*\*/g, "").replace(/^#+\s*/gm, ""),
      tag: "Product",
      accent: "#10B981",
    });
  };

  const wordCount = output ? output.trim().split(/\s+/).length : 0;

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[styles.content, { paddingHorizontal: isMobile ? 16 : 30 }]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <View style={styles.badge}>
          <PenTool size={13} color="#34D399" />
          <Text style={styles.badgeText}>EDITORIAL STUDIO</Text>
        </View>
        <Text style={[styles.title, { color: theme.text }]}>AI Writer</Text>
        <Text style={[styles.subtitle, { color: theme.textMuted }]}>
          Craft high-converting articles, product descriptions, executive emails, and launch posts.
        </Text>
      </View>

      <View style={[styles.columns, isMobile && { flexDirection: "column" }]}>
        {/* Left Controls */}
        <GlassCard strong padding={18} radius={24} style={{ flex: isMobile ? undefined : 0.95 }}>
          <Text style={[styles.label, { color: theme.textMuted }]}>Format</Text>
          <View style={styles.pillsWrap}>
            {CONTENT_TYPES.map((ct) => {
              const active = contentType === ct;
              return (
                <Pressable
                  key={ct}
                  onPress={() => setContentType(ct)}
                  style={[
                    styles.pill,
                    {
                      backgroundColor: active ? "rgba(16, 185, 129, 0.24)" : theme.chipBg,
                      borderColor: active ? "#34D399" : theme.glassBorder,
                    },
                  ]}
                >
                  <Text style={[styles.pillText, { color: active ? "#FFFFFF" : theme.textSecondary }]}>
                    {ct}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={[styles.label, { color: theme.textMuted, marginTop: 14 }]}>Topic or Brief</Text>
          <TextInput
            value={topic}
            onChangeText={setTopic}
            placeholder="Describe what you want ORBYTE to write..."
            placeholderTextColor={theme.textMuted}
            multiline
            style={[
              styles.briefInput,
              { color: theme.text, backgroundColor: theme.inputBg, borderColor: theme.glassBorder },
            ]}
          />

          <Text style={[styles.label, { color: theme.textMuted, marginTop: 14 }]}>Voice & Tone</Text>
          <View style={styles.pillsWrap}>
            {TONES.map((t) => {
              const active = tone === t;
              return (
                <Pressable
                  key={t}
                  onPress={() => setTone(t)}
                  style={[
                    styles.pill,
                    {
                      backgroundColor: active ? "rgba(99, 102, 241, 0.26)" : theme.chipBg,
                      borderColor: active ? "#818CF8" : theme.glassBorder,
                    },
                  ]}
                >
                  <Text style={[styles.pillText, { color: active ? "#FFFFFF" : theme.textSecondary }]}>
                    {t}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={[styles.label, { color: theme.textMuted, marginTop: 14 }]}>Length</Text>
          <View style={styles.pillsWrap}>
            {LENGTHS.map((l) => {
              const active = length === l;
              return (
                <Pressable
                  key={l}
                  onPress={() => setLength(l)}
                  style={[
                    styles.pill,
                    {
                      backgroundColor: active ? "rgba(99, 102, 241, 0.26)" : theme.chipBg,
                      borderColor: active ? "#818CF8" : theme.glassBorder,
                    },
                  ]}
                >
                  <Text style={[styles.pillText, { color: active ? "#FFFFFF" : theme.textSecondary }]}>
                    {l}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Pressable onPress={() => handleGenerate()} disabled={isGenerating} style={{ marginTop: 18 }}>
            <LinearGradient
              colors={["#059669", "#06B6D4"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.generateBtn}
            >
              <Sparkles size={16} color="#FFFFFF" />
              <Text style={styles.generateBtnText}>
                {isGenerating ? "Composing Draft..." : "Generate Content"}
              </Text>
            </LinearGradient>
          </Pressable>
        </GlassCard>

        {/* Right Output Canvas */}
        <GlassCard padding={20} radius={24} style={{ flex: isMobile ? undefined : 1.15 }}>
          <View style={styles.outputHeader}>
            <View>
              <Text style={[styles.outputTitle, { color: theme.text }]}>Generated Output</Text>
              <Text style={[styles.outputMeta, { color: theme.textMuted }]}>
                {contentType} · {tone} · {wordCount} words
              </Text>
            </View>
            <View style={styles.outputActions}>
              <Pressable
                onPress={() => handleGenerate()}
                style={[styles.iconBtn, { backgroundColor: theme.chipBg, borderColor: theme.glassBorder }]}
              >
                <RefreshCw size={15} color={theme.textSecondary} />
              </Pressable>
              <Pressable
                onPress={handleCopy}
                style={[styles.iconBtn, { backgroundColor: theme.chipBg, borderColor: theme.glassBorder }]}
              >
                <Copy size={15} color={theme.textSecondary} />
              </Pressable>
              <Pressable
                onPress={handleSaveNote}
                style={[styles.saveBtn, { backgroundColor: "rgba(16, 185, 129, 0.2)", borderColor: "rgba(52, 211, 153, 0.45)" }]}
              >
                <BookmarkPlus size={14} color={isDark ? "#6EE7B7" : "#059669"} />
                <Text style={[styles.saveBtnText, { color: isDark ? "#6EE7B7" : "#059669" }]}>
                  Save Note
                </Text>
              </Pressable>
            </View>
          </View>

          <View style={[styles.canvasBox, { backgroundColor: theme.inputBg, borderColor: theme.glassBorder }]}>
            <TextInput
              value={output}
              onChangeText={setOutput}
              multiline
              style={[styles.outputText, { color: theme.text }]}
            />
          </View>
        </GlassCard>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  content: {
    paddingTop: 20,
    paddingBottom: 40,
    maxWidth: 1120,
    width: "100%",
    alignSelf: "center",
  },
  header: { marginBottom: 18 },
  badge: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 8 },
  badgeText: { fontSize: 11, fontWeight: "800", color: "#34D399", letterSpacing: 1 },
  title: { fontSize: 28, fontWeight: "800", letterSpacing: -0.5 },
  subtitle: { fontSize: 14, marginTop: 4 },
  columns: { flexDirection: "row", gap: 16, alignItems: "flex-start" },
  label: {
    fontSize: 11.5,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.8,
    marginBottom: 8,
  },
  pillsWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  pill: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999, borderWidth: 1 },
  pillText: { fontSize: 12.5, fontWeight: "600" },
  briefInput: {
    minHeight: 88,
    borderRadius: 15,
    borderWidth: 1,
    padding: 13,
    fontSize: 14,
    textAlignVertical: "top",
  },
  generateBtn: {
    height: 46,
    borderRadius: 999,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  generateBtnText: { color: "#FFFFFF", fontSize: 14, fontWeight: "700" },
  outputHeader: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
    marginBottom: 14,
  },
  outputTitle: { fontSize: 17, fontWeight: "800" },
  outputMeta: { fontSize: 12, marginTop: 2 },
  outputActions: { flexDirection: "row", alignItems: "center", gap: 8 },
  iconBtn: {
    width: 34,
    height: 34,
    borderRadius: 11,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  saveBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 11,
    height: 34,
    borderRadius: 11,
    borderWidth: 1,
  },
  saveBtnText: { fontSize: 12, fontWeight: "700" },
  canvasBox: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 15,
    minHeight: 330,
  },
  outputText: {
    fontSize: 14.5,
    lineHeight: 23,
    minHeight: 300,
    textAlignVertical: "top",
  },
});

