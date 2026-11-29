import React from "react";
import { Image, StyleSheet, View } from "react-native";

export default function OrbyteLogo({ size = 34, compact = false, style }) {
  // Original uploaded logo aspect ratio: 566 / 258 ~= 2.194
  const height = size;
  const fullWidth = Math.round(size * 2.194);

  if (compact) {
    // Show only the iconic left glowing cosmic orb / planet emblem
    return (
      <View
        style={[
          styles.compactWrap,
          {
            width: size,
            height: size,
            borderRadius: Math.round(size * 0.28),
          },
          style,
        ]}
      >
        <Image
          source={require("../../assets/images/orbyte-logo.png")}
          style={{
            width: Math.round(size * 2.194),
            height: size,
            position: "absolute",
            left: 0,
            top: 0,
          }}
          resizeMode="cover"
        />
      </View>
    );
  }

  return (
    <View style={[styles.row, style]}>
      <Image
        source={require("../../assets/images/orbyte-logo.png")}
        style={{
          width: fullWidth,
          height: height,
        }}
        resizeMode="contain"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
  },
  compactWrap: {
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
});
