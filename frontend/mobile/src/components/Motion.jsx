import { useEffect, useRef } from "react";
import { Animated, Easing, Pressable, StyleSheet, Text, View } from "react-native";

export function FadeSlideIn({
  children,
  delay = 0,
  duration = 420,
  offsetY = 18,
  style,
}) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(offsetY)).current;

  useEffect(() => {
    const animation = Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration,
        delay,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.spring(translateY, {
        toValue: 0,
        delay,
        speed: 14,
        bounciness: 4,
        useNativeDriver: true,
      }),
    ]);
    animation.start();
    return () => animation.stop();
  }, [delay, duration, opacity, translateY]);

  return (
    <Animated.View style={[style, { opacity, transform: [{ translateY }] }]}>
      {children}
    </Animated.View>
  );
}

export function ScalePressable({
  children,
  onPress,
  disabled,
  style,
  scaleTo = 0.965,
  hitSlop,
  accessibilityLabel,
}) {
  const scale = useRef(new Animated.Value(1)).current;

  const animateTo = (val) => {
    Animated.spring(scale, {
      toValue: val,
      speed: 36,
      bounciness: 4,
      useNativeDriver: true,
    }).start();
  };

  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      onPressIn={() => !disabled && animateTo(scaleTo)}
      onPressOut={() => animateTo(1)}
      hitSlop={hitSlop}
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
    >
      <Animated.View style={[style, { transform: [{ scale }] }]}>
        {children}
      </Animated.View>
    </Pressable>
  );
}

export function ShimmerBlock({ width = "100%", height = 16, borderRadius = 8, colors, style }) {
  const pulse = useRef(new Animated.Value(0.45)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 750,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0.45,
          duration: 750,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);

  return (
    <Animated.View
      style={[
        {
          width,
          height,
          borderRadius,
          backgroundColor: colors.shimmerHighlight,
          opacity: pulse,
        },
        style,
      ]}
    />
  );
}

export function AnimatedBadge({ count, colors }) {
  const scale = useRef(new Animated.Value(1)).current;
  const prevCount = useRef(count);

  useEffect(() => {
    if (count > 0 && count !== prevCount.current) {
      scale.setValue(0.6);
      Animated.spring(scale, {
        toValue: 1,
        speed: 24,
        bounciness: 14,
        useNativeDriver: true,
      }).start();
    }
    prevCount.current = count;
  }, [count, scale]);

  if (!count || count <= 0) return null;

  return (
    <Animated.View
      style={[
        styles.badge,
        {
          backgroundColor: colors.accent,
          transform: [{ scale }],
        },
      ]}
    >
      <Text style={[styles.badgeText, { color: colors.accentText }]}>
        {count > 99 ? "99+" : count}
      </Text>
    </Animated.View>
  );
}

export function ProgressBar({ value = 0, colors, height = 4 }) {
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(anim, {
      toValue: Math.max(0, Math.min(1, value)),
      duration: 500,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [value, anim]);

  return (
    <View
      style={{
        height,
        borderRadius: height,
        backgroundColor: colors.surfaceElevated,
        overflow: "hidden",
      }}
    >
      <Animated.View
        style={{
          height: "100%",
          width: "100%",
          backgroundColor: colors.accent,
          borderRadius: height,
          transform: [
            {
              scaleX: anim,
            },
          ],
          transformOrigin: "left",
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    position: "absolute",
    top: -4,
    right: -10,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    paddingHorizontal: 4,
    alignItems: "center",
    justifyContent: "center",
  },
  badgeText: {
    fontSize: 10,
    fontWeight: "800",
    fontVariant: ["tabular-nums"],
  },
});
