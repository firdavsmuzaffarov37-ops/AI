import React from "react";
import { Platform, Pressable, StyleSheet, View } from "react-native";
import { useTheme } from "../context/ThemeContext";

export default function GlassCard({
  children,
  style,
  onPress,
  strong = false,
  highlight = false,
  padding = 18,
  radius = 22,
}) {
  const { theme, isDark } = useTheme();

  const cardStyles = [
    styles.base,
    {
      backgroundColor: strong ? theme.glassStrong : theme.glass,
      borderColor: highlight ? theme.glassBorderStrong : theme.glassBorder,
      borderRadius: radius,
      padding,
      ...(Platform.OS === "web"
        ? {
            backdropFilter: "blur(22px)",
            WebkitBackdropFilter: "blur(22px)",
            boxShadow: isDark
              ? highlight
                ? "0 14px 36px rgba(99, 102, 241, 0.22), inset 0 1px 0 rgba(255,255,255,0.14)"
                : "0 10px 30px rgba(4, 7, 22, 0.36), inset 0 1px 0 rgba(255,255,255,0.1)"
              : "0 10px 28px rgba(79, 70, 229, 0.08), inset 0 1px 0 rgba(255,255,255,0.85)",
            transition: "transform 180ms ease, border-color 180ms ease, background-color 180ms ease",
          }
        : {
            shadowColor: theme.shadowColor,
            shadowOpacity: isDark ? 0.22 : 0.09,
            shadowRadius: 16,
            shadowOffset: { width: 0, height: 8 },
            elevation: 6,
          }),
    },
    style,
  ];

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        style={({ pressed, hovered }) => [
          ...cardStyles,
          hovered && Platform.OS === "web"
            ? {
                borderColor: theme.glassBorderStrong,
                backgroundColor: theme.glassHover,
                transform: [{ translateY: -2 }],
              }
            : null,
          pressed ? { transform: [{ scale: 0.985 }], opacity: 0.94 } : null,
        ]}
      >
        {children}
      </Pressable>
    );
  }

  return <View style={cardStyles}>{children}</View>;
}

const styles = StyleSheet.create({
  base: {
    borderWidth: 1,
    overflow: "hidden",
  },
});

