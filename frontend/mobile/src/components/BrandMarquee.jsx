import { useEffect, useRef, useState } from "react";
import { Animated, Easing, StyleSheet, Text, View } from "react-native";

const BRANDS = [
  { name: "hp", style: { fontStyle: "italic", fontWeight: "800", fontSize: 17, letterSpacing: -0.5 } },
  { name: "DELL", style: { fontWeight: "800", fontSize: 15, letterSpacing: 1.6 } },
  { name: "Lenovo", style: { fontWeight: "700", fontSize: 16, letterSpacing: -0.3 } },
  { name: "ASUS", style: { fontWeight: "800", fontSize: 14, letterSpacing: 2.2 } },
  { name: "Canon", style: { fontWeight: "700", fontSize: 17, letterSpacing: -0.2 } },
  { name: "PRINTRONIX", style: { fontWeight: "700", fontSize: 12, letterSpacing: 1.8 } },
  { name: "MICROTEK", style: { fontWeight: "800", fontSize: 13, letterSpacing: 1.4 } },
  { name: "PROMARK", style: { fontWeight: "800", fontSize: 13, letterSpacing: 1.3 } },
  { name: "Woodsquare", style: { fontWeight: "600", fontSize: 15, letterSpacing: -0.2 } },
  { name: "BenQ", style: { fontWeight: "800", fontSize: 15, letterSpacing: -0.2 } },
  { name: "realme", style: { fontWeight: "700", fontSize: 15, letterSpacing: 0.2 } },
  { name: "Xiaomi", style: { fontWeight: "700", fontSize: 15, letterSpacing: 0.1 } },
];

export function BrandMarquee({ colors }) {
  const [contentWidth, setContentWidth] = useState(0);
  const translateX = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (contentWidth <= 0) return;
    translateX.setValue(0);

    const duration = Math.max(18000, contentWidth * 28);
    const loop = Animated.loop(
      Animated.timing(translateX, {
        toValue: -contentWidth,
        duration,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    );
    loop.start();
    return () => loop.stop();
  }, [contentWidth, translateX]);

  const renderStrip = (prefix) => (
    <View style={styles.strip}>
      {BRANDS.map((brand) => (
        <Text
          key={`${prefix}-${brand.name}`}
          style={[
            styles.brandText,
            brand.style,
            { color: colors.textSecondary },
          ]}
        >
          {brand.name}
        </Text>
      ))}
    </View>
  );

  return (
    <View style={styles.wrapper}>
      <Text style={[styles.heading, { color: colors.muted }]}>OEM ecosystem</Text>
      <View
        style={[
          styles.trackContainer,
          { borderTopColor: colors.border, borderBottomColor: colors.border },
        ]}
      >
        <Animated.View
          style={[
            styles.animatedRow,
            { transform: [{ translateX }] },
          ]}
        >
          <View
            onLayout={(e) => {
              const w = Math.round(e.nativeEvent.layout.width);
              if (w > 0 && w !== contentWidth) setContentWidth(w);
            }}
          >
            {renderStrip("a")}
          </View>
          {renderStrip("b")}
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: 10,
  },
  heading: {
    fontSize: 12,
    fontWeight: "600",
    paddingHorizontal: 20,
    letterSpacing: 0.3,
  },
  trackContainer: {
    overflow: "hidden",
    paddingVertical: 14,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  animatedRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  strip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 32,
    paddingRight: 32,
  },
  brandText: {
    opacity: 0.72,
  },
});
