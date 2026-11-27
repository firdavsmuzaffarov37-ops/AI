import React from "react";
import { StyleSheet, Text, View } from "react-native";
import Svg, { Circle, Defs, LinearGradient as SvgGradient, Path, Stop } from "react-native-svg";
import { useTheme } from "../context/ThemeContext";

export default function OrbyteLogo({ size = 32, compact = false, showBadge = true }) {
  const { theme } = useTheme();

  return (
    <View style={styles.row}>
      <Svg width={size} height={size} viewBox="0 0 40 40">
        <Defs>
          <SvgGradient id="orbyteGrad" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0%" stopColor="#A5B4FC" />
            <Stop offset="45%" stopColor="#818CF8" />
            <Stop offset="100%" stopColor="#FB923C" />
          </SvgGradient>
        </Defs>
        {/* Outer geometric orbit nodes inspired by Orbyte emblem */}
        <Path
          d="M20 4 L32 11 L32 29 L20 36 L8 29 L8 11 Z"
          stroke="url(#orbyteGrad)"
          strokeWidth="2.4"
          fill="rgba(124, 58, 237, 0.16)"
          strokeLinejoin="round"
        />
        <Circle cx="20" cy="20" r="6" stroke="#FFFFFF" strokeWidth="2.2" fill="rgba(99, 102, 241, 0.45)" />
        <Circle cx="20" cy="4" r="2.6" fill="#E0E7FF" />
        <Circle cx="32" cy="20" r="2.4" fill="#FDBA74" />
        <Circle cx="8" cy="20" r="2.4" fill="#38BDF8" />
        <Circle cx="20" cy="36" r="2.6" fill="#A855F7" />
      </Svg>

      {!compact && (
        <View style={styles.wordmarkRow}>
          <Text style={[styles.brandText, { color: theme.text }]}>ORBYTE</Text>
          {showBadge && (
            <View style={styles.aiBadge}>
              <Text style={styles.aiBadgeText}>AI</Text>
            </View>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  wordmarkRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  brandText: {
    fontSize: 18,
    fontWeight: "800",
    letterSpacing: 1.4,
  },
  aiBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    backgroundColor: "rgba(124, 58, 237, 0.25)",
    borderWidth: 1,
    borderColor: "rgba(167, 139, 250, 0.45)",
  },
  aiBadgeText: {
    fontSize: 10,
    fontWeight: "800",
    color: "#C4B5FD",
    letterSpacing: 0.8,
  },
});

