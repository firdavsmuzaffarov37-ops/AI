import React, { useEffect, useRef, useState } from "react";
import { Animated, Easing, Image, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { useTheme } from "../context/ThemeContext";

const GREETINGS = [
  "Hey there! 👋\nNeed a boost?",
  "Ready to research\nor create? ✨",
  "Just speak or type\nyour next big idea!",
  "Orbyte Nova 4.0\nis online & listening!",
];

export default function RobotHero({ compact = false, onInteract }) {
  const { theme, isDark } = useTheme();
  const [greetingIndex, setGreetingIndex] = useState(0);

  const floatAnim = useRef(new Animated.Value(0)).current;
  const glowAnim = useRef(new Animated.Value(0.65)).current;
  const bubbleAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const floatLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, {
          toValue: -10,
          duration: 2400,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: Platform.OS !== "web",
        }),
        Animated.timing(floatAnim, {
          toValue: 2,
          duration: 2400,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: Platform.OS !== "web",
        }),
      ])
    );

    const glowLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, {
          toValue: 1,
          duration: 2200,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: Platform.OS !== "web",
        }),
        Animated.timing(glowAnim, {
          toValue: 0.58,
          duration: 2200,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: Platform.OS !== "web",
        }),
      ])
    );

    floatLoop.start();
    glowLoop.start();

    return () => {
      floatLoop.stop();
      glowLoop.stop();
    };
  }, [floatAnim, glowAnim]);

  const handleTapRobot = () => {
    Animated.sequence([
      Animated.timing(bubbleAnim, {
        toValue: 0.88,
        duration: 100,
        useNativeDriver: Platform.OS !== "web",
      }),
      Animated.spring(bubbleAnim, {
        toValue: 1,
        friction: 5,
        useNativeDriver: Platform.OS !== "web",
      }),
    ]).start();
    setGreetingIndex((prev) => (prev + 1) % GREETINGS.length);
    if (onInteract) onInteract();
  };

  const robotSize = compact ? 168 : 228;

  return (
    <View style={[styles.wrapper, { minHeight: robotSize + 18 }]}>
      {/* Breathing volumetric halo behind 3D robot */}
      <Animated.View
        pointerEvents="none"
        style={[
          styles.auraRing,
          {
            width: robotSize * 1.15,
            height: robotSize * 1.15,
            borderRadius: robotSize,
            opacity: glowAnim,
            backgroundColor: isDark
              ? "rgba(99, 102, 241, 0.2)"
              : "rgba(99, 102, 241, 0.16)",
            ...(Platform.OS === "web"
              ? {
                  filter: "blur(38px)",
                }
              : {}),
          },
        ]}
      />

      <Pressable onPress={handleTapRobot} style={styles.stage} accessibilityLabel="Orbyte AI 3D Robot">
        <Animated.View style={{ transform: [{ translateY: floatAnim }] }}>
          <View
            style={[
              styles.robotFrame,
              {
                width: robotSize,
                height: robotSize,
                borderRadius: robotSize / 2,
              },
            ]}
          >
            <Image
              source={require("../../assets/images/orbyte-robot.png")}
              style={{ width: robotSize, height: robotSize }}
              resizeMode="contain"
            />
          </View>
        </Animated.View>

        {/* Iconic floating speech bubble matching Orbyte reference */}
        <Animated.View
          style={[
            styles.speechBubble,
            compact ? styles.speechBubbleCompact : null,
            {
              backgroundColor: isDark ? "rgba(255, 255, 255, 0.94)" : "#FFFFFF",
              borderColor: isDark ? "rgba(255, 255, 255, 0.5)" : "rgba(99, 102, 241, 0.2)",
              transform: [{ scale: bubbleAnim }, { translateY: floatAnim }],
              ...(Platform.OS === "web"
                ? {
                    boxShadow: "0 12px 30px rgba(15, 23, 42, 0.28)",
                  }
                : {
                    shadowColor: "#0F172A",
                    shadowOpacity: 0.22,
                    shadowRadius: 12,
                    shadowOffset: { width: 0, height: 6 },
                    elevation: 8,
                  }),
            },
          ]}
        >
          <Text style={[styles.bubbleText, { color: "#0F172A" }]}>
            {GREETINGS[greetingIndex]}
          </Text>
          {/* Floating thought dots leading toward the robot */}
          <View style={[styles.dotLg, { backgroundColor: "#FFFFFF" }]} />
          <View style={[styles.dotSm, { backgroundColor: "rgba(255,255,255,0.85)" }]} />
        </Animated.View>
      </Pressable>

      {/* Subtle hovering shadow ellipse beneath the floating robot */}
      <Animated.View
        pointerEvents="none"
        style={[
          styles.floorShadow,
          {
            width: robotSize * 0.48,
            opacity: glowAnim,
            backgroundColor: isDark
              ? "rgba(99, 102, 241, 0.28)"
              : "rgba(99, 102, 241, 0.22)",
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
    marginVertical: 4,
  },
  auraRing: {
    position: "absolute",
  },
  stage: {
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  robotFrame: {
    alignItems: "center",
    justifyContent: "center",
  },
  speechBubble: {
    position: "absolute",
    top: 10,
    right: -82,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 16,
    borderWidth: 1,
    maxWidth: 158,
  },
  speechBubbleCompact: {
    right: -42,
    top: -4,
    paddingHorizontal: 11,
    paddingVertical: 8,
    maxWidth: 136,
  },
  bubbleText: {
    fontSize: 12.5,
    fontWeight: "600",
    lineHeight: 17,
  },
  dotLg: {
    position: "absolute",
    left: -9,
    bottom: 6,
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  dotSm: {
    position: "absolute",
    left: -17,
    bottom: 0,
    width: 5,
    height: 5,
    borderRadius: 2.5,
  },
  floorShadow: {
    height: 10,
    borderRadius: 999,
    marginTop: -6,
    transform: [{ scaleY: 0.5 }],
  },
});

