import React, { useEffect, useRef } from "react";
import { Animated, Platform, StyleSheet, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Sparkles } from "lucide-react-native";
import { useTheme } from "../context/ThemeContext";

export default function TypingIndicator({ label = "ORBYTE AI is thinking" }) {
  const { theme } = useTheme();
  const dots = [
    useRef(new Animated.Value(0.35)).current,
    useRef(new Animated.Value(0.35)).current,
    useRef(new Animated.Value(0.35)).current,
  ];

  useEffect(() => {
    const animations = dots.map((dot, idx) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(idx * 160),
          Animated.timing(dot, {
            toValue: 1,
            duration: 380,
            useNativeDriver: Platform.OS !== "web",
          }),
          Animated.timing(dot, {
            toValue: 0.35,
            duration: 380,
            useNativeDriver: Platform.OS !== "web",
          }),
        ])
      )
    );
    animations.forEach((a) => a.start());
    return () => animations.forEach((a) => a.stop());
  }, []);

  return (
    <View style={styles.row}>
      <LinearGradient colors={["#6366F1", "#A855F7", "#FB923C"]} style={styles.avatar}>
        <Sparkles size={14} color="#FFFFFF" />
      </LinearGradient>
      <View
        style={[
          styles.bubble,
          { backgroundColor: theme.aiBubbleBg, borderColor: theme.glassBorder },
        ]}
      >
        <Text style={[styles.label, { color: theme.textSecondary }]}>{label}</Text>
        <View style={styles.dotsRow}>
          {dots.map((anim, i) => (
            <Animated.View
              key={i}
              style={[
                styles.dot,
                {
                  backgroundColor: i === 2 ? "#FB923C" : "#A78BFA",
                  opacity: anim,
                  transform: [
                    {
                      scale: anim.interpolate({
                        inputRange: [0.35, 1],
                        outputRange: [0.85, 1.2],
                      }),
                    },
                  ],
                },
              ]}
            />
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 16,
  },
  avatar: {
    width: 30,
    height: 30,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  bubble: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 18,
    borderWidth: 1,
  },
  label: {
    fontSize: 12.5,
    fontWeight: "600",
  },
  dotsRow: {
    flexDirection: "row",
    gap: 5,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
});

