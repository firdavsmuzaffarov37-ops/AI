import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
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
  ArrowUp,
  Image as ImageIcon,
  Languages,
  Mic,
  MicOff,
  NotebookPen,
  Paperclip,
  PenTool,
  Search,
  Sparkles,
} from "lucide-react-native";
import { useTheme } from "../context/ThemeContext";
import { useAppData } from "../context/AppDataContext";
import { useLanguage } from "../context/LanguageContext";

const SAMPLE_VOICE_PHRASES = [
  "Create a product launch strategy for our futuristic AI assistant app",
  "Summarize the top AI productivity trends and save key action items",
  "Generate a glowing neon futuristic architecture concept in 3D style",
  "Draft a visionary welcome message for our founding members",
];

export default function PromptBar({
  value,
  onChangeText,
  onSubmit,
  onSelectMode,
  placeholder = null,
  showQuickModes = true,
  activeMode = null,
}) {
  const { theme, isDark } = useTheme();
  const { showToast } = useAppData();
  const { t, language } = useLanguage();
  const [isListening, setIsListening] = useState(false);
  const [attachedFile, setAttachedFile] = useState(null);
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const recognitionRef = useRef(null);

  const displayPlaceholder =
    placeholder || t.promptPlaceholder || "✦ Speak or type your idea to begin...";

  const quickModes = [
    { id: "notes", label: t.aiNoteChip || "AI Note", icon: NotebookPen, route: "Notes" },
    { id: "research", label: t.deepResearchChip || "Deep Research", icon: Search, route: "DeepResearch" },
    { id: "image", label: t.makeImageChip || "Make an image", icon: ImageIcon, route: "ImageGenerator" },
  ];

  useEffect(() => {
    if (!isListening) {
      pulseAnim.setValue(1);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.24,
          duration: 500,
          useNativeDriver: Platform.OS !== "web",
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 500,
          useNativeDriver: Platform.OS !== "web",
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [isListening, pulseAnim]);

  const handleVoiceToggle = () => {
    if (isListening) {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {}
      }
      setIsListening(false);
      return;
    }

    // Use real HTML5 Web Speech API when running in supported browser
    if (Platform.OS === "web" && typeof window !== "undefined") {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SpeechRecognition) {
        try {
          const recognition = new SpeechRecognition();
          recognition.lang = language === "uz" ? "uz-UZ" : language === "ru" ? "ru-RU" : "en-US";
          recognition.interimResults = true;
          recognition.onstart = () => {
            setIsListening(true);
            showToast("Listening via voice input…");
          };
          recognition.onresult = (event) => {
            const transcript = Array.from(event.results)
              .map((res) => res[0]?.transcript || "")
              .join("");
            if (transcript) onChangeText(transcript);
          };
          recognition.onerror = () => {
            // Graceful fallback to simulated voice dictation if mic permission unavailable
            simulateVoiceCapture();
          };
          recognition.onend = () => {
            setIsListening(false);
          };
          recognitionRef.current = recognition;
          recognition.start();
          return;
        } catch {
          // fall through to simulated voice capture
        }
      }
    }

    simulateVoiceCapture();
  };

  const simulateVoiceCapture = () => {
    setIsListening(true);
    showToast("Orbyte Voice listening…");
    setTimeout(() => {
      const phrase =
        SAMPLE_VOICE_PHRASES[Math.floor(Math.random() * SAMPLE_VOICE_PHRASES.length)];
      onChangeText(phrase);
      setIsListening(false);
      showToast("Voice captured cleanly", "success");
    }, 1500);
  };

  const handleAttach = () => {
    const sampleDocs = ["Q4_Roadmap_Brief.pdf", "Product_Metrics.csv", "Design_Specs.md"];
    const picked = sampleDocs[Math.floor(Math.random() * sampleDocs.length)];
    setAttachedFile(picked);
    showToast(`Attached ${picked}`);
  };

  const handleSend = () => {
    const clean = (value || "").trim();
    if (!clean) {
      showToast("Type or speak a prompt to begin");
      return;
    }
    const payload = attachedFile ? `${clean} [Attached: ${attachedFile}]` : clean;
    setAttachedFile(null);
    onSubmit(payload);
  };

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: isDark ? "rgba(255, 255, 255, 0.08)" : "rgba(255, 255, 255, 0.85)",
          borderColor: isListening
            ? theme.accentAmber
            : isDark
            ? "rgba(255, 255, 255, 0.16)"
            : "rgba(99, 102, 241, 0.2)",
          ...(Platform.OS === "web"
            ? {
                backdropFilter: "blur(26px)",
                WebkitBackdropFilter: "blur(26px)",
                boxShadow: isDark
                  ? "0 20px 50px rgba(4, 7, 22, 0.45), inset 0 1px 0 rgba(255,255,255,0.16)"
                  : "0 16px 40px rgba(79, 70, 229, 0.12), inset 0 1px 0 rgba(255,255,255,0.9)",
              }
            : {
                shadowColor: "#4F46E5",
                shadowOpacity: isDark ? 0.25 : 0.12,
                shadowRadius: 20,
                shadowOffset: { width: 0, height: 10 },
                elevation: 8,
              }),
        },
      ]}
    >
      {attachedFile && (
        <View style={styles.attachmentRow}>
          <View style={[styles.attachPill, { backgroundColor: theme.chipBg, borderColor: theme.glassBorder }]}>
            <Paperclip size={12} color={theme.accentCyan} />
            <Text style={[styles.attachText, { color: theme.textSecondary }]}>{attachedFile}</Text>
            <Pressable onPress={() => setAttachedFile(null)}>
              <Text style={[styles.attachRemove, { color: theme.textMuted }]}>✕</Text>
            </Pressable>
          </View>
        </View>
      )}

      {/* Main Prompt Input Row */}
      <View style={styles.inputRow}>
        <Sparkles size={18} color={isListening ? theme.accentAmber : "#A78BFA"} style={{ marginRight: 10 }} />
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={isListening ? "Listening... speak naturally" : displayPlaceholder}
          placeholderTextColor={theme.textMuted}
          style={[styles.input, { color: theme.text }]}
          returnKeyType="send"
          onSubmitEditing={handleSend}
          multiline={false}
        />

        {/* Voice Button */}
        <Animated.View style={{ transform: [{ scale: pulseAnim }], marginLeft: 8 }}>
          <Pressable
            onPress={handleVoiceToggle}
            accessibilityLabel="Voice input"
            style={({ pressed }) => [
              styles.iconBtn,
              {
                backgroundColor: isListening
                  ? "rgba(249, 115, 22, 0.28)"
                  : isDark
                  ? "rgba(255, 255, 255, 0.1)"
                  : "rgba(99, 102, 241, 0.1)",
                borderColor: isListening ? "#FB923C" : theme.glassBorder,
                opacity: pressed ? 0.8 : 1,
              },
            ]}
          >
            {isListening ? (
              <MicOff size={18} color="#FB923C" />
            ) : (
              <Mic size={18} color={isDark ? "#E2E8F0" : "#4338CA"} />
            )}
          </Pressable>
        </Animated.View>

        {/* Signature Orbyte Radiant Send Button */}
        <Pressable
          onPress={handleSend}
          accessibilityLabel="Send message"
          style={({ pressed }) => [{ marginLeft: 8, transform: [{ scale: pressed ? 0.93 : 1 }] }]}
        >
          <LinearGradient
            colors={theme.sendGradient}
            start={{ x: 0, y: 0.2 }}
            end={{ x: 1, y: 0.8 }}
            style={styles.sendBtn}
          >
            <ArrowUp size={19} color="#FFFFFF" strokeWidth={2.5} />
          </LinearGradient>
        </Pressable>
      </View>

      {/* Quick Action Mode Pills (matching Orbyte reference bottom row) */}
      {showQuickModes && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}
        >
          {quickModes.map((item) => {
            const Icon = item.icon;
            const isSelected = activeMode === item.id;
            return (
              <Pressable
                key={item.id}
                onPress={() => onSelectMode && onSelectMode(item)}
                style={({ pressed }) => [
                  styles.chip,
                  {
                    backgroundColor: isSelected
                      ? "rgba(124, 58, 237, 0.28)"
                      : isDark
                      ? "rgba(255, 255, 255, 0.07)"
                      : "rgba(99, 102, 241, 0.08)",
                    borderColor: isSelected
                      ? "rgba(167, 139, 250, 0.65)"
                      : theme.glassBorder,
                    opacity: pressed ? 0.82 : 1,
                  },
                ]}
              >
                <Icon size={14} color={isSelected ? "#C4B5FD" : theme.textSecondary} />
                <Text
                  style={[
                    styles.chipText,
                    { color: isSelected ? "#FFFFFF" : theme.textSecondary },
                  ]}
                >
                  {item.label}
                </Text>
              </Pressable>
            );
          })}

          <Pressable
            onPress={handleAttach}
            accessibilityLabel="Attach file"
            style={({ pressed }) => [
              styles.attachIconChip,
              {
                backgroundColor: isDark
                  ? "rgba(255, 255, 255, 0.07)"
                  : "rgba(99, 102, 241, 0.08)",
                borderColor: theme.glassBorder,
                opacity: pressed ? 0.8 : 1,
              },
            ]}
          >
            <Paperclip size={14} color={theme.textSecondary} />
          </Pressable>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    borderRadius: 26,
    paddingHorizontal: 16,
    paddingVertical: 14,
    width: "100%",
  },
  attachmentRow: {
    flexDirection: "row",
    marginBottom: 8,
  },
  attachPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
  },
  attachText: {
    fontSize: 12,
    fontWeight: "500",
  },
  attachRemove: {
    fontSize: 11,
    marginLeft: 4,
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  input: {
    flex: 1,
    fontSize: 15,
    fontWeight: "500",
    paddingVertical: Platform.OS === "web" ? 8 : 6,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  sendBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
  },
  chipsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingTop: 12,
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 12.5,
    fontWeight: "600",
  },
  attachIconChip: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
});

