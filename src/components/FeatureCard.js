import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import {
  ArrowUpRight,
  Image as ImageIcon,
  Languages,
  MessageSquare,
  NotebookPen,
  PenTool,
  Sparkles,
} from "lucide-react-native";
import GlassCard from "./GlassCard";
import { useTheme } from "../context/ThemeContext";

const ICON_MAP = {
  MessageSquare,
  Sparkles,
  Image: ImageIcon,
  NotebookPen,
  PenTool,
  Languages,
};

export default function FeatureCard({ feature, onPress, style }) {
  const { theme, isDark } = useTheme();
  const Icon = ICON_MAP[feature.icon] || Sparkles;

  return (
    <GlassCard onPress={() => onPress && onPress(feature)} padding={18} radius={22} style={[styles.card, style]}>
      <View style={styles.topRow}>
        <LinearGradient
          colors={feature.gradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.iconBox}
        >
          <Icon size={20} color="#FFFFFF" strokeWidth={2.1} />
        </LinearGradient>

        <View
          style={[
            styles.badge,
            {
              backgroundColor: isDark ? "rgba(255,255,255,0.08)" : "rgba(99,102,241,0.1)",
              borderColor: theme.glassBorder,
            },
          ]}
        >
          <Text style={[styles.badgeText, { color: theme.textSecondary }]}>{feature.badge}</Text>
        </View>
      </View>

      <Text style={[styles.title, { color: theme.text }]} numberOfLines={1}>
        {feature.title}
      </Text>
      <Text style={[styles.description, { color: theme.textMuted }]} numberOfLines={2}>
        {feature.description}
      </Text>

      <View style={styles.footerRow}>
        <Text style={[styles.actionLabel, { color: isDark ? "#A5B4FC" : theme.accent }]}>
          Launch studio
        </Text>
        <ArrowUpRight size={15} color={isDark ? "#A5B4FC" : theme.accent} />
      </View>
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minHeight: 156,
    justifyContent: "space-between",
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  iconBox: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  badge: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
  },
  badgeText: {
    fontSize: 10.5,
    fontWeight: "700",
    letterSpacing: 0.4,
  },
  title: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 5,
    letterSpacing: -0.2,
  },
  description: {
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 14,
  },
  footerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  actionLabel: {
    fontSize: 12,
    fontWeight: "700",
  },
});

