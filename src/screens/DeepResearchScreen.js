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
  CheckCircle2,
  Copy,
  FileText,
  Globe,
  Layers,
  Search,
  Sparkles,
} from "lucide-react-native";
import GlassCard from "../components/GlassCard";
import { generateResearchReport } from "../data/aiEngine";
import { useTheme } from "../context/ThemeContext";
import { useAppData } from "../context/AppDataContext";

const DEPTHS = ["Executive Brief", "Deep Synthesis", "Technical Audit"];
const SAMPLE_TOPICS = [
  "Spatial AI Interfaces & Ambient Computing 2026",
  "On-Device Neural Inference for Mobile Apps",
  "Sustainable AI Data Center Energy Innovation",
];
const RESEARCH_STAGES = [
  "Scanning peer-reviewed sources & benchmarks...",
  "Cross-referencing empirical data & metrics...",
  "Synthesizing structured executive report...",
];

export default function DeepResearchScreen({ route }) {
  const { width } = useWindowDimensions();
  const isMobile = width < 768;

  const { theme, isDark } = useTheme();
  const { reports, addReport, addNote, showToast } = useAppData();

  const [topic, setTopic] = useState(route?.params?.initialTopic || "");
  const [depth, setDepth] = useState("Deep Synthesis");
  const [isResearching, setIsResearching] = useState(false);
  const [stageIndex, setStageIndex] = useState(0);
  const [selectedReportId, setSelectedReportId] = useState(reports[0]?.id || null);

  useEffect(() => {
    if (route?.params?.initialTopic) {
      setTopic(route.params.initialTopic);
      runResearch(route.params.initialTopic);
    }
  }, [route?.params?.initialTopic]);

  const activeReport =
    reports.find((r) => r.id === selectedReportId) || reports[0] || null;

  const runResearch = (customTopic = null) => {
    const query = (customTopic || topic).trim();
    if (!query) {
      showToast("Enter a topic to research");
      return;
    }
    setIsResearching(true);
    setStageIndex(0);

    setTimeout(() => setStageIndex(1), 550);
    setTimeout(() => setStageIndex(2), 1150);
    setTimeout(() => {
      const nextReport = generateResearchReport(query, depth);
      addReport(nextReport);
      setSelectedReportId(nextReport.id);
      setIsResearching(false);
    }, 1750);
  };

  const handleCopyReport = async () => {
    if (!activeReport) return;
    const text = `${activeReport.topic}\n\nSummary:\n${activeReport.summary}\n\nKey Findings:\n${activeReport.findings
      .map((f) => `- ${f.title} (${f.metric}): ${f.detail}`)
      .join("\n")}`;
    await Clipboard.setStringAsync(text);
    showToast("Research report copied", "success");
  };

  const handleSaveToNotes = () => {
    if (!activeReport) return;
    addNote({
      title: `Research: ${activeReport.topic.slice(0, 42)}`,
      content: `${activeReport.summary}\n\nKey Findings:\n${activeReport.findings
        .map((f) => `• ${f.title}: ${f.detail}`)
        .join("\n")}`,
      tag: "Research",
      accent: "#3B82F6",
      aiSummary: `${activeReport.sourcesCount} sources synthesized (${activeReport.confidence} confidence).`,
    });
  };

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[styles.content, { paddingHorizontal: isMobile ? 16 : 30 }]}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.badge}>
          <Sparkles size={13} color="#38BDF8" />
          <Text style={styles.badgeText}>MULTI-SOURCE INTELLIGENCE</Text>
        </View>
        <Text style={[styles.title, { color: theme.text }]}>Deep Research</Text>
        <Text style={[styles.subtitle, { color: theme.textMuted }]}>
          Explore complex topics and generate structured, citation-backed reports in seconds.
        </Text>
      </View>

      {/* Research Input Console */}
      <GlassCard strong padding={18} radius={24} style={{ marginBottom: 20 }}>
        <View
          style={[
            styles.inputWrap,
            { backgroundColor: theme.inputBg, borderColor: theme.glassBorder },
          ]}
        >
          <Search size={18} color="#38BDF8" />
          <TextInput
            value={topic}
            onChangeText={setTopic}
            placeholder="What topic would you like ORBYTE to research deeply?"
            placeholderTextColor={theme.textMuted}
            style={[styles.input, { color: theme.text }]}
            onSubmitEditing={() => runResearch()}
          />
        </View>

        {/* Depth Options & Run Button */}
        <View style={[styles.controlsRow, isMobile && { flexDirection: "column", alignItems: "stretch" }]}>
          <View style={styles.depthRow}>
            {DEPTHS.map((d) => {
              const active = depth === d;
              return (
                <Pressable
                  key={d}
                  onPress={() => setDepth(d)}
                  style={[
                    styles.depthPill,
                    {
                      backgroundColor: active
                        ? "rgba(59, 130, 246, 0.25)"
                        : theme.chipBg,
                      borderColor: active ? "#38BDF8" : theme.glassBorder,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.depthText,
                      { color: active ? "#FFFFFF" : theme.textSecondary },
                    ]}
                  >
                    {d}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Pressable onPress={() => runResearch()} disabled={isResearching}>
            <LinearGradient
              colors={["#2563EB", "#7C3AED"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.runBtn}
            >
              <Sparkles size={16} color="#FFFFFF" />
              <Text style={styles.runBtnText}>
                {isResearching ? "Synthesizing..." : "Generate Report"}
              </Text>
            </LinearGradient>
          </Pressable>
        </View>

        {/* Sample Topic Pills */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.samplesRow}
        >
          {SAMPLE_TOPICS.map((item, idx) => (
            <Pressable
              key={idx}
              onPress={() => {
                setTopic(item);
                runResearch(item);
              }}
              style={[
                styles.sampleChip,
                { backgroundColor: theme.chipBg, borderColor: theme.glassBorder },
              ]}
            >
              <Text style={[styles.sampleText, { color: theme.textSecondary }]}>
                {item}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </GlassCard>

      {/* Active Research Progress Bar */}
      {isResearching && (
        <GlassCard highlight padding={18} radius={22} style={{ marginBottom: 20 }}>
          <View style={styles.progressHeader}>
            <Layers size={18} color="#38BDF8" />
            <Text style={[styles.progressTitle, { color: theme.text }]}>
              {RESEARCH_STAGES[stageIndex]}
            </Text>
          </View>
          <View style={[styles.track, { backgroundColor: theme.chipBg }]}>
            <LinearGradient
              colors={["#38BDF8", "#8B5CF6", "#FB923C"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={[styles.fill, { width: `${((stageIndex + 1) / 3) * 100}%` }]}
            />
          </View>
        </GlassCard>
      )}

      {/* Report Tabs */}
      {reports.length > 1 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.reportTabs}
        >
          {reports.map((rep) => {
            const active = rep.id === activeReport?.id;
            return (
              <Pressable
                key={rep.id}
                onPress={() => setSelectedReportId(rep.id)}
                style={[
                  styles.reportTab,
                  {
                    backgroundColor: active ? "rgba(124, 58, 237, 0.25)" : theme.glass,
                    borderColor: active ? theme.glassBorderStrong : theme.glassBorder,
                  },
                ]}
              >
                <FileText size={13} color={active ? "#C4B5FD" : theme.textMuted} />
                <Text
                  style={[styles.reportTabText, { color: active ? theme.text : theme.textSecondary }]}
                  numberOfLines={1}
                >
                  {rep.topic}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      )}

      {/* Structured Research Report */}
      {activeReport && (
        <GlassCard padding={22} radius={26}>
          <View style={styles.reportTopRow}>
            <View style={{ flex: 1 }}>
              <View style={styles.metaPills}>
                <View style={styles.metaBadge}>
                  <Text style={styles.metaBadgeText}>{activeReport.depth}</Text>
                </View>
                <Text style={[styles.metaMuted, { color: theme.textMuted }]}>
                  {activeReport.sourcesCount} sources · {activeReport.confidence} confidence · {activeReport.readTime}
                </Text>
              </View>
              <Text style={[styles.reportTitle, { color: theme.text }]}>
                {activeReport.topic}
              </Text>
            </View>

            <View style={styles.reportActions}>
              <Pressable
                onPress={handleCopyReport}
                style={[styles.actionIconBtn, { backgroundColor: theme.chipBg, borderColor: theme.glassBorder }]}
              >
                <Copy size={15} color={theme.textSecondary} />
              </Pressable>
              <Pressable
                onPress={handleSaveToNotes}
                style={[styles.saveNoteBtn, { backgroundColor: "rgba(124, 58, 237, 0.2)", borderColor: theme.glassBorderStrong }]}
              >
                <BookmarkPlus size={15} color={isDark ? "#E0E7FF" : theme.accent} />
                <Text style={[styles.saveNoteText, { color: isDark ? "#E0E7FF" : theme.accent }]}>
                  Save Note
                </Text>
              </Pressable>
            </View>
          </View>

          {/* Executive Summary */}
          <Text style={[styles.subHeading, { color: theme.text }]}>Executive Summary</Text>
          <Text style={[styles.bodyText, { color: theme.textSecondary }]}>
            {activeReport.summary}
          </Text>

          {/* Key Findings Cards */}
          <Text style={[styles.subHeading, { color: theme.text, marginTop: 20 }]}>
            Key Analytical Findings
          </Text>
          <View style={styles.findingsGrid}>
            {activeReport.findings.map((finding, idx) => (
              <View
                key={idx}
                style={[
                  styles.findingCard,
                  {
                    width: isMobile ? "100%" : "31.8%",
                    backgroundColor: theme.chipBg,
                    borderColor: theme.glassBorder,
                  },
                ]}
              >
                <View style={styles.metricPill}>
                  <Text style={styles.metricText}>{finding.metric}</Text>
                </View>
                <Text style={[styles.findingTitle, { color: theme.text }]}>
                  {finding.title}
                </Text>
                <Text style={[styles.findingDetail, { color: theme.textMuted }]}>
                  {finding.detail}
                </Text>
              </View>
            ))}
          </View>

          {/* Strategic Recommendations */}
          <Text style={[styles.subHeading, { color: theme.text, marginTop: 22 }]}>
            Strategic Recommendations
          </Text>
          {activeReport.recommendations.map((rec, idx) => (
            <View key={idx} style={styles.recRow}>
              <CheckCircle2 size={16} color={theme.success} style={{ marginTop: 2 }} />
              <Text style={[styles.recText, { color: theme.textSecondary }]}>{rec}</Text>
            </View>
          ))}

          {/* Sources */}
          <Text style={[styles.subHeading, { color: theme.text, marginTop: 20 }]}>
            Cited Sources
          </Text>
          <View style={styles.sourcesWrap}>
            {activeReport.sources.map((src, idx) => (
              <View
                key={idx}
                style={[
                  styles.sourceChip,
                  { backgroundColor: theme.chipBg, borderColor: theme.glassBorder },
                ]}
              >
                <Globe size={12} color="#38BDF8" />
                <Text style={[styles.sourceText, { color: theme.textSecondary }]}>{src}</Text>
              </View>
            ))}
          </View>
        </GlassCard>
      )}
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
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 8,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: "800",
    color: "#38BDF8",
    letterSpacing: 1,
  },
  title: { fontSize: 28, fontWeight: "800", letterSpacing: -0.5 },
  subtitle: { fontSize: 14, marginTop: 4, lineHeight: 20 },
  inputWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
    height: 48,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 14,
  },
  input: { flex: 1, fontSize: 15, fontWeight: "500" },
  controlsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  depthRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  depthPill: {
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
  depthText: { fontSize: 12.5, fontWeight: "600" },
  runBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 11,
    borderRadius: 999,
  },
  runBtnText: { color: "#FFFFFF", fontSize: 13.5, fontWeight: "700" },
  samplesRow: { gap: 8, paddingTop: 14 },
  sampleChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
  sampleText: { fontSize: 12, fontWeight: "500" },
  progressHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 12,
  },
  progressTitle: { fontSize: 14, fontWeight: "700" },
  track: { height: 7, borderRadius: 999, overflow: "hidden" },
  fill: { height: "100%", borderRadius: 999 },
  reportTabs: { gap: 8, marginBottom: 14 },
  reportTab: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    maxWidth: 240,
  },
  reportTabText: { fontSize: 12.5, fontWeight: "600" },
  reportTopRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 12,
    marginBottom: 16,
  },
  metaPills: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 8,
    marginBottom: 6,
  },
  metaBadge: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 999,
    backgroundColor: "rgba(56, 189, 248, 0.16)",
  },
  metaBadgeText: { color: "#38BDF8", fontSize: 11, fontWeight: "700" },
  metaMuted: { fontSize: 12, fontWeight: "500" },
  reportTitle: { fontSize: 21, fontWeight: "800", lineHeight: 28 },
  reportActions: { flexDirection: "row", alignItems: "center", gap: 8 },
  actionIconBtn: {
    width: 36,
    height: 36,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  saveNoteBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    height: 36,
    borderRadius: 12,
    borderWidth: 1,
  },
  saveNoteText: { fontSize: 12.5, fontWeight: "700" },
  subHeading: { fontSize: 15.5, fontWeight: "800", marginBottom: 8 },
  bodyText: { fontSize: 14.5, lineHeight: 22 },
  findingsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  findingCard: {
    padding: 14,
    borderRadius: 18,
    borderWidth: 1,
  },
  metricPill: {
    alignSelf: "flex-start",
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
    backgroundColor: "rgba(124, 58, 237, 0.22)",
    marginBottom: 8,
  },
  metricText: { color: "#C4B5FD", fontSize: 11.5, fontWeight: "800" },
  findingTitle: { fontSize: 14, fontWeight: "700", marginBottom: 5 },
  findingDetail: { fontSize: 12.5, lineHeight: 18 },
  recRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 9,
    marginBottom: 9,
  },
  recText: { flex: 1, fontSize: 13.8, lineHeight: 20 },
  sourcesWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  sourceChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 12,
    borderWidth: 1,
  },
  sourceText: { fontSize: 12, fontWeight: "500" },
});
