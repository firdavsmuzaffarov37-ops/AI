import React, { useEffect, useState } from "react";
import {
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Svg, { Circle, Defs, LinearGradient as SvgGrad, Path, RadialGradient, Rect, Stop } from "react-native-svg";
import * as Clipboard from "expo-clipboard";
import {
  Copy,
  Heart,
  Image as ImageIcon,
  Sparkles,
  Wand2,
  X,
} from "lucide-react-native";
import GlassCard from "../components/GlassCard";
import { hashPromptToPalette } from "../data/aiEngine";
import { useTheme } from "../context/ThemeContext";
import { useAppData } from "../context/AppDataContext";

const STYLES = ["3D Octane", "Cyberpunk Neon", "Minimalist Glass", "Holographic Macro"];
const RATIOS = ["1:1", "16:9", "9:16"];
const INSPIRATION_PROMPTS = [
  "Glowing amethyst crystal AI core floating over a futuristic obsidian ocean",
  "Luminous electric-blue glass bridge in a misty neon sky city",
  "Minimalist floating pearlescent observatory bathed in purple aurora light",
];

function ProceduralArtwork({ artwork, height = 220 }) {
  const [c0, c1, c2, c3] = artwork.palette || ["#070B1E", "#5B4BFF", "#A855F7", "#FB923C"];
  const v = artwork.variant || 0;

  return (
    <View style={{ width: "100%", height, overflow: "hidden" }}>
      <Svg width="100%" height="100%" viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice">
        <Defs>
          <SvgGrad id={`bg-${artwork.id}`} x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0%" stopColor={c0} />
            <Stop offset="55%" stopColor={c1} />
            <Stop offset="100%" stopColor={c0} />
          </SvgGrad>
          <RadialGradient id={`orb1-${artwork.id}`} cx="32%" cy="34%" r="48%">
            <Stop offset="0%" stopColor={c3} stopOpacity="0.95" />
            <Stop offset="55%" stopColor={c2} stopOpacity="0.45" />
            <Stop offset="100%" stopColor={c0} stopOpacity="0" />
          </RadialGradient>
          <RadialGradient id={`orb2-${artwork.id}`} cx="72%" cy="68%" r="46%">
            <Stop offset="0%" stopColor={c2} stopOpacity="0.9" />
            <Stop offset="60%" stopColor={c1} stopOpacity="0.35" />
            <Stop offset="100%" stopColor={c0} stopOpacity="0" />
          </RadialGradient>
        </Defs>
        <Rect width="400" height="400" fill={`url(#bg-${artwork.id})`} />
        <Rect width="400" height="400" fill={`url(#orb1-${artwork.id})`} />
        <Rect width="400" height="400" fill={`url(#orb2-${artwork.id})`} />
        <Circle cx={150 + v * 22} cy={170} r={86} fill="rgba(255,255,255,0.12)" stroke={c3} strokeWidth="2.2" />
        <Circle cx={245 - v * 15} cy={225} r={62} fill="rgba(255,255,255,0.08)" stroke="#FFFFFF" strokeWidth="1.5" strokeOpacity="0.55" />
        <Path
          d={`M 40 ${280 - v * 15} Q 200 ${110 + v * 20} 360 ${250 + v * 10}`}
          stroke={c3}
          strokeWidth="3"
          fill="none"
          strokeOpacity="0.8"
        />
        <Path
          d={`M 30 ${320 - v * 10} Q 210 ${180 - v * 12} 375 ${290}`}
          stroke="#FFFFFF"
          strokeWidth="1.5"
          fill="none"
          strokeOpacity="0.55"
        />
        <Circle cx="110" cy="95" r="3" fill="#FFFFFF" />
        <Circle cx="305" cy="115" r="2.5" fill="#FDE047" />
        <Circle cx="265" cy="80" r="2" fill="#FFFFFF" />
        <Circle cx="90" cy="295" r="2.5" fill={c3} />
      </Svg>
    </View>
  );
}

export default function ImageGeneratorScreen({ route }) {
  const { width } = useWindowDimensions();
  const isMobile = width < 768;

  const { theme } = useTheme();
  const { images, addGeneratedImage, toggleFavoriteImage, showToast } = useAppData();

  const [prompt, setPrompt] = useState(route?.params?.initialPrompt || "");
  const [selectedStyle, setSelectedStyle] = useState("3D Octane");
  const [aspectRatio, setAspectRatio] = useState("1:1");
  const [isGenerating, setIsGenerating] = useState(false);
  const [previewArtwork, setPreviewArtwork] = useState(null);

  useEffect(() => {
    if (route?.params?.initialPrompt) {
      setPrompt(route.params.initialPrompt);
    }
  }, [route?.params?.initialPrompt]);

  const handleGenerate = () => {
    const clean = prompt.trim();
    if (!clean) {
      showToast("Describe an image prompt first");
      return;
    }
    setIsGenerating(true);

    setTimeout(() => {
      const lower = clean.toLowerCase();
      let matchedSource = null;
      if (lower.includes("city") || lower.includes("cyber") || lower.includes("neon street")) {
        matchedSource = require("../../assets/images/gallery-cyber-city.jpg");
      } else if (lower.includes("nebula") || lower.includes("space") || lower.includes("galaxy")) {
        matchedSource = require("../../assets/images/gallery-cosmic-nebula.jpg");
      } else if (lower.includes("house") || lower.includes("architecture") || lower.includes("ocean")) {
        matchedSource = require("../../assets/images/gallery-ai-architecture.jpg");
      } else if (lower.includes("flower") || lower.includes("orchid") || lower.includes("butterfly")) {
        matchedSource = require("../../assets/images/gallery-botanical.jpg");
      }

      const { colors, seed, variant } = hashPromptToPalette(clean, selectedStyle);
      const artwork = {
        id: `img-${Date.now()}`,
        prompt: clean,
        style: selectedStyle,
        aspectRatio,
        resolution: aspectRatio === "1:1" ? "2048 × 2048" : aspectRatio === "16:9" ? "2560 × 1440" : "1440 × 2560",
        createdAt: "Just now",
        favorite: false,
        source: matchedSource,
        palette: colors,
        seed,
        variant,
      };
      addGeneratedImage(artwork);
      setIsGenerating(false);
      setPrompt("");
    }, 1400);
  };

  const handleCopyPrompt = async (text) => {
    await Clipboard.setStringAsync(text);
    showToast("Prompt copied", "success");
  };

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[styles.content, { paddingHorizontal: isMobile ? 16 : 30 }]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <View style={styles.badge}>
          <ImageIcon size={13} color="#F472B6" />
          <Text style={styles.badgeText}>ORBYTE VISION HD</Text>
        </View>
        <Text style={[styles.title, { color: theme.text }]}>AI Image Generator</Text>
        <Text style={[styles.subtitle, { color: theme.textMuted }]}>
          Transform imagination into studio-grade 3D visuals, concept art, and holographic imagery.
        </Text>
      </View>

      {/* Prompt Studio Card */}
      <GlassCard strong padding={18} radius={24} style={{ marginBottom: 22 }}>
        <TextInput
          value={prompt}
          onChangeText={setPrompt}
          placeholder="Describe your scene, lighting, textures, and mood..."
          placeholderTextColor={theme.textMuted}
          multiline
          style={[
            styles.promptArea,
            {
              color: theme.text,
              backgroundColor: theme.inputBg,
              borderColor: theme.glassBorder,
            },
          ]}
        />

        {/* Style Presets */}
        <Text style={[styles.label, { color: theme.textMuted }]}>Visual Style</Text>
        <View style={styles.pillsRow}>
          {STYLES.map((st) => {
            const active = selectedStyle === st;
            return (
              <Pressable
                key={st}
                onPress={() => setSelectedStyle(st)}
                style={[
                  styles.pill,
                  {
                    backgroundColor: active ? "rgba(168, 85, 247, 0.28)" : theme.chipBg,
                    borderColor: active ? "#C084FC" : theme.glassBorder,
                  },
                ]}
              >
                <Text style={[styles.pillText, { color: active ? "#FFFFFF" : theme.textSecondary }]}>
                  {st}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Aspect Ratio + Generate CTA */}
        <View style={[styles.bottomControls, isMobile && { flexDirection: "column", alignItems: "stretch" }]}>
          <View style={styles.ratioRow}>
            {RATIOS.map((r) => {
              const active = aspectRatio === r;
              return (
                <Pressable
                  key={r}
                  onPress={() => setAspectRatio(r)}
                  style={[
                    styles.ratioPill,
                    {
                      backgroundColor: active ? "rgba(99, 102, 241, 0.25)" : theme.chipBg,
                      borderColor: active ? "#818CF8" : theme.glassBorder,
                    },
                  ]}
                >
                  <Text style={[styles.pillText, { color: active ? "#FFFFFF" : theme.textSecondary }]}>
                    {r}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Pressable onPress={handleGenerate} disabled={isGenerating}>
            <LinearGradient
              colors={["#9333EA", "#EC4899", "#FB923C"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.generateBtn}
            >
              <Wand2 size={16} color="#FFFFFF" />
              <Text style={styles.generateBtnText}>
                {isGenerating ? "Rendering Vision HD..." : "Generate Artwork"}
              </Text>
            </LinearGradient>
          </Pressable>
        </View>

        {/* Quick Prompts */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.inspireRow}
        >
          {INSPIRATION_PROMPTS.map((item, idx) => (
            <Pressable
              key={idx}
              onPress={() => setPrompt(item)}
              style={[styles.inspireChip, { backgroundColor: theme.chipBg, borderColor: theme.glassBorder }]}
            >
              <Sparkles size={12} color="#F472B6" />
              <Text style={[styles.inspireText, { color: theme.textSecondary }]} numberOfLines={1}>
                {item}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </GlassCard>

      {/* Gallery Grid */}
      <View style={styles.galleryHeader}>
        <Text style={[styles.galleryTitle, { color: theme.text }]}>Generated Gallery</Text>
        <Text style={[styles.galleryCount, { color: theme.textMuted }]}>
          {images.length} artworks
        </Text>
      </View>

      <View style={styles.grid}>
        {images.map((item) => (
          <View
            key={item.id}
            style={{ width: isMobile ? "100%" : "48.6%" }}
          >
            <GlassCard
              onPress={() => setPreviewArtwork(item)}
              padding={0}
              radius={22}
            >
              <View style={styles.artMediaWrap}>
                {item.source ? (
                  <Image source={item.source} style={styles.artImage} resizeMode="cover" />
                ) : (
                  <ProceduralArtwork artwork={item} height={240} />
                )}

                <View style={styles.artTopOverlay}>
                  <View style={styles.styleTag}>
                    <Text style={styles.styleTagText}>{item.style}</Text>
                  </View>
                  <Pressable
                    onPress={() => toggleFavoriteImage(item.id)}
                    style={styles.heartBtn}
                  >
                    <Heart
                      size={16}
                      color={item.favorite ? "#F43F5E" : "#FFFFFF"}
                      fill={item.favorite ? "#F43F5E" : "transparent"}
                    />
                  </Pressable>
                </View>
              </View>

              <View style={styles.artBody}>
                <Text style={[styles.artPrompt, { color: theme.text }]} numberOfLines={2}>
                  {item.prompt}
                </Text>
                <View style={styles.artMetaRow}>
                  <Text style={[styles.artMeta, { color: theme.textMuted }]}>
                    {item.resolution} · {item.createdAt}
                  </Text>
                  <Pressable onPress={() => handleCopyPrompt(item.prompt)}>
                    <Copy size={14} color={theme.textMuted} />
                  </Pressable>
                </View>
              </View>
            </GlassCard>
          </View>
        ))}
      </View>

      {/* Full Lightbox Modal */}
      <Modal
        visible={!!previewArtwork}
        transparent
        animationType="fade"
        onRequestClose={() => setPreviewArtwork(null)}
      >
        <Pressable style={styles.modalBackdrop} onPress={() => setPreviewArtwork(null)}>
          {previewArtwork && (
            <Pressable
              onPress={(e) => e.stopPropagation()}
              style={[
                styles.modalCard,
                { backgroundColor: "#0B1026", borderColor: theme.glassBorderStrong },
              ]}
            >
              <Pressable onPress={() => setPreviewArtwork(null)} style={styles.modalClose}>
                <X size={18} color="#FFFFFF" />
              </Pressable>

              {previewArtwork.source ? (
                <Image
                  source={previewArtwork.source}
                  style={styles.modalImage}
                  resizeMode="cover"
                />
              ) : (
                <ProceduralArtwork artwork={previewArtwork} height={320} />
              )}

              <View style={styles.modalInfo}>
                <Text style={styles.modalStyle}>
                  {previewArtwork.style} · {previewArtwork.resolution}
                </Text>
                <Text style={styles.modalPrompt}>{previewArtwork.prompt}</Text>
                <Pressable
                  onPress={() => handleCopyPrompt(previewArtwork.prompt)}
                  style={styles.modalCopyBtn}
                >
                  <Copy size={14} color="#FFFFFF" />
                  <Text style={styles.modalCopyText}>Copy Prompt</Text>
                </Pressable>
              </View>
            </Pressable>
          )}
        </Pressable>
      </Modal>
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
  badgeText: { fontSize: 11, fontWeight: "800", color: "#F472B6", letterSpacing: 1 },
  title: { fontSize: 28, fontWeight: "800", letterSpacing: -0.5 },
  subtitle: { fontSize: 14, marginTop: 4, lineHeight: 20 },
  promptArea: {
    minHeight: 76,
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    fontSize: 14.5,
    textAlignVertical: "top",
    marginBottom: 14,
  },
  label: {
    fontSize: 11.5,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.8,
    marginBottom: 8,
  },
  pillsRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 16 },
  pill: { paddingHorizontal: 13, paddingVertical: 7, borderRadius: 999, borderWidth: 1 },
  pillText: { fontSize: 12.5, fontWeight: "600" },
  bottomControls: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  ratioRow: { flexDirection: "row", gap: 8 },
  ratioPill: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 12, borderWidth: 1 },
  generateBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingHorizontal: 22,
    paddingVertical: 11,
    borderRadius: 999,
  },
  generateBtnText: { color: "#FFFFFF", fontSize: 13.5, fontWeight: "700" },
  inspireRow: { gap: 8, paddingTop: 14 },
  inspireChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    maxWidth: 320,
  },
  inspireText: { fontSize: 12, fontWeight: "500" },
  galleryHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  galleryTitle: { fontSize: 19, fontWeight: "800" },
  galleryCount: { fontSize: 13, fontWeight: "600" },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 16 },
  artMediaWrap: { position: "relative" },
  artImage: { width: "100%", height: 240 },
  artTopOverlay: {
    position: "absolute",
    top: 12,
    left: 12,
    right: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  styleTag: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: "rgba(5, 8, 22, 0.72)",
  },
  styleTagText: { color: "#F8FAFC", fontSize: 11, fontWeight: "700" },
  heartBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "rgba(5, 8, 22, 0.65)",
    alignItems: "center",
    justifyContent: "center",
  },
  artBody: { padding: 14 },
  artPrompt: { fontSize: 13.5, fontWeight: "600", lineHeight: 19, marginBottom: 8 },
  artMetaRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  artMeta: { fontSize: 11.5 },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(3, 6, 18, 0.85)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modalCard: {
    width: "100%",
    maxWidth: 520,
    borderRadius: 26,
    borderWidth: 1,
    overflow: "hidden",
  },
  modalClose: {
    position: "absolute",
    top: 12,
    right: 12,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "rgba(5, 8, 22, 0.75)",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 10,
  },
  modalImage: { width: "100%", height: 340 },
  modalInfo: { padding: 18 },
  modalStyle: { color: "#C084FC", fontSize: 12, fontWeight: "700", marginBottom: 6 },
  modalPrompt: { color: "#F8FAFC", fontSize: 14.5, lineHeight: 21, marginBottom: 14 },
  modalCopyBtn: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: "rgba(124, 58, 237, 0.35)",
  },
  modalCopyText: { color: "#FFFFFF", fontSize: 12.5, fontWeight: "700" },
});

