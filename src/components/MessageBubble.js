import React, { useEffect, useRef, useState } from "react";
import { Animated, Image, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import * as Clipboard from "expo-clipboard";
import { BookmarkPlus, Check, Copy, Sparkles } from "lucide-react-native";
import { useTheme } from "../context/ThemeContext";
import { useAppData } from "../context/AppDataContext";

function FormattedText({ text, color, boldColor }) {
  const safeText = typeof text === "string" ? text : String(text || "");
  const parts = safeText.split(/(\*\*[^*]+\*\*)/g);
  return (
    <Text style={[styles.messageText, { color }]}>
      {parts.map((part, idx) => {
        if (part.startsWith("**") && part.endsWith("**")) {
          return (
            <Text key={idx} style={{ fontWeight: "700", color: boldColor }}>
              {part.slice(2, -2)}
            </Text>
          );
        }
        return <Text key={idx}>{part}</Text>;
      })}
    </Text>
  );
}

export default function MessageBubble({ message, onSaveToNotes }) {
  const { theme, isDark } = useTheme();
  const { showToast } = useAppData();
  const [copied, setCopied] = useState(false);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(10)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 280,
        useNativeDriver: Platform.OS !== "web",
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 280,
        useNativeDriver: Platform.OS !== "web",
      }),
    ]).start();
  }, [fadeAnim, slideAnim]);

  if (!message) return null;
  const isUser = message.role === "user";

  const handleCopy = async () => {
    try {
      await Clipboard.setStringAsync(message.text || "");
      setCopied(true);
      showToast("Message copied to clipboard", "success");
      setTimeout(() => setCopied(false), 1800);
    } catch {
      showToast("Copied text");
    }
  };

  return (
    <Animated.View
      style={[
        styles.row,
        isUser ? styles.rowUser : styles.rowAi,
        { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
      ]}
    >
      {!isUser && (
        <LinearGradient colors={["#6366F1", "#A855F7", "#FB923C"]} style={styles.aiAvatar}>
          <Sparkles size={15} color="#FFFFFF" />
        </LinearGradient>
      )}

      <View style={[styles.bubbleCol, isUser ? styles.bubbleColUser : styles.bubbleColAi]}>
        {isUser ? (
          <LinearGradient
            colors={theme.userBubbleGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[styles.bubble, styles.userBubble]}
          >
            {message.image && (
              <View style={styles.bubbleImageWrap}>
                <Image
                  source={{ uri: message.image }}
                  style={styles.bubbleImage}
                  resizeMode="cover"
                />
              </View>
            )}
            <FormattedText text={message.text} color="#FFFFFF" boldColor="#FFFFFF" />
          </LinearGradient>
        ) : (
          <View
            style={[
              styles.bubble,
              styles.aiBubble,
              {
                backgroundColor: theme.aiBubbleBg,
                borderColor: theme.glassBorder,
                ...(Platform.OS === "web"
                  ? {
                      backdropFilter: "blur(18px)",
                      WebkitBackdropFilter: "blur(18px)",
                    }
                  : {}),
              },
            ]}
          >
            <FormattedText
              text={message.text}
              color={theme.text}
              boldColor={isDark ? "#E0E7FF" : "#312E81"}
            />
          </View>
        )}

        {/* Meta row: Timestamp + Copy + Save Note */}
        <View style={[styles.metaRow, isUser && styles.metaRowUser]}>
          <Text style={[styles.timestamp, { color: theme.textMuted }]}>
            {isUser ? "You" : "ORBYTE AI"} · {message.timestamp}
          </Text>

          <Pressable
            onPress={handleCopy}
            style={({ pressed }) => [styles.actionBtn, pressed && { opacity: 0.7 }]}
            accessibilityLabel="Copy message"
          >
            {copied ? (
              <Check size={13} color={theme.success} />
            ) : (
              <Copy size={13} color={theme.textMuted} />
            )}
            <Text style={[styles.actionText, { color: copied ? theme.success : theme.textMuted }]}>
              {copied ? "Copied" : "Copy"}
            </Text>
          </Pressable>

          {!isUser && onSaveToNotes && (
            <Pressable
              onPress={() => onSaveToNotes(message)}
              style={({ pressed }) => [styles.actionBtn, pressed && { opacity: 0.7 }]}
            >
              <BookmarkPlus size={13} color={theme.textMuted} />
              <Text style={[styles.actionText, { color: theme.textMuted }]}>Save Note</Text>
            </Pressable>
          )}
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 18,
    gap: 10,
  },
  rowUser: {
    justifyContent: "flex-end",
  },
  rowAi: {
    justifyContent: "flex-start",
  },
  aiAvatar: {
    width: 32,
    height: 32,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
  },
  bubbleCol: {
    maxWidth: "82%",
  },
  bubbleColUser: {
    alignItems: "flex-end",
  },
  bubbleColAi: {
    alignItems: "flex-start",
  },
  bubble: {
    paddingHorizontal: 16,
    paddingVertical: 13,
    borderRadius: 22,
  },
  userBubble: {
    borderBottomRightRadius: 6,
  },
  bubbleImageWrap: {
    borderRadius: 14,
    overflow: "hidden",
    marginBottom: 8,
    maxWidth: 280,
  },
  bubbleImage: {
    width: 260,
    height: 180,
    borderRadius: 14,
  },
  aiBubble: {
    borderBottomLeftRadius: 6,
    borderWidth: 1,
  },
  messageText: {
    fontSize: 14.5,
    lineHeight: 22,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginTop: 6,
    paddingHorizontal: 4,
  },
  metaRowUser: {
    justifyContent: "flex-end",
  },
  timestamp: {
    fontSize: 11,
    fontWeight: "500",
  },
  actionBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  actionText: {
    fontSize: 11,
    fontWeight: "600",
  },
});

