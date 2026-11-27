import React from "react";
import { StyleSheet, View } from "react-native";
import Svg, { Defs, RadialGradient, Rect, Stop } from "react-native-svg";
import { useTheme } from "../context/ThemeContext";

export default function AuroraBackground({ children, style }) {
  const { theme, isDark } = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: theme.bg }, style]}>
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <Svg width="100%" height="100%" preserveAspectRatio="none" viewBox="0 0 1000 1000">
          <Defs>
            {/* Top-center luminous violet-indigo halo */}
            <RadialGradient id="topCenter" cx="50%" cy="6%" rx="48%" ry="38%">
              <Stop offset="0%" stopColor={isDark ? "#6366F1" : "#818CF8"} stopOpacity={isDark ? "0.38" : "0.28"} />
              <Stop offset="55%" stopColor={isDark ? "#4338CA" : "#A5B4FC"} stopOpacity={isDark ? "0.14" : "0.1"} />
              <Stop offset="100%" stopColor={theme.bg} stopOpacity="0" />
            </RadialGradient>

            {/* Bottom-left dreamy purple/lavender Orbyte mist */}
            <RadialGradient id="bottomLeft" cx="12%" cy="76%" rx="48%" ry="46%">
              <Stop offset="0%" stopColor={isDark ? "#8B5CF6" : "#A78BFA"} stopOpacity={isDark ? "0.45" : "0.34"} />
              <Stop offset="50%" stopColor={isDark ? "#6D28D9" : "#C4B5FD"} stopOpacity={isDark ? "0.18" : "0.14"} />
              <Stop offset="100%" stopColor={theme.bg} stopOpacity="0" />
            </RadialGradient>

            {/* Upper-left pearl electric-blue glow */}
            <RadialGradient id="upperLeft" cx="16%" cy="22%" rx="36%" ry="34%">
              <Stop offset="0%" stopColor={isDark ? "#93C5FD" : "#38BDF8"} stopOpacity={isDark ? "0.24" : "0.22"} />
              <Stop offset="60%" stopColor={isDark ? "#3B82F6" : "#93C5FD"} stopOpacity={isDark ? "0.08" : "0.08"} />
              <Stop offset="100%" stopColor={theme.bg} stopOpacity="0" />
            </RadialGradient>

            {/* Bottom-right signature Orbyte warm amber-coral radiance */}
            <RadialGradient id="bottomRight" cx="88%" cy="78%" rx="42%" ry="46%">
              <Stop offset="0%" stopColor={isDark ? "#FB923C" : "#FDBA74"} stopOpacity={isDark ? "0.34" : "0.3"} />
              <Stop offset="48%" stopColor={isDark ? "#9333EA" : "#C084FC"} stopOpacity={isDark ? "0.14" : "0.12"} />
              <Stop offset="100%" stopColor={theme.bg} stopOpacity="0" />
            </RadialGradient>

            {/* Upper-right luminous silver-blue veil */}
            <RadialGradient id="upperRight" cx="92%" cy="14%" rx="34%" ry="34%">
              <Stop offset="0%" stopColor={isDark ? "#E0E7FF" : "#BAE6FD"} stopOpacity={isDark ? "0.22" : "0.3"} />
              <Stop offset="60%" stopColor={isDark ? "#6366F1" : "#818CF8"} stopOpacity={isDark ? "0.07" : "0.08"} />
              <Stop offset="100%" stopColor={theme.bg} stopOpacity="0" />
            </RadialGradient>
          </Defs>

          <Rect x="0" y="0" width="1000" height="1000" fill={theme.bg} />
          <Rect x="0" y="0" width="1000" height="1000" fill="url(#topCenter)" />
          <Rect x="0" y="0" width="1000" height="1000" fill="url(#bottomLeft)" />
          <Rect x="0" y="0" width="1000" height="1000" fill="url(#upperLeft)" />
          <Rect x="0" y="0" width="1000" height="1000" fill="url(#bottomRight)" />
          <Rect x="0" y="0" width="1000" height="1000" fill="url(#upperRight)" />
        </Svg>
      </View>
      <View style={styles.content}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    position: "relative",
    overflow: "hidden",
  },
  content: {
    flex: 1,
    zIndex: 1,
  },
});

