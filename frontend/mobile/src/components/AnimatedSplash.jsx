import { useEffect, useRef, useState } from "react";
import {
  Animated,
  Easing,
  Image,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const LOGO_SOURCE = require("../../assets/logo.png");
const MIN_DISPLAY_MS = 2600;
const MAX_WAIT_MS = 4500;
const SKIP_UNLOCK_MS = 700;

export function AnimatedSplash({ ready = false, onLayoutReady, onFinish }) {
  const insets = useSafeAreaInsets();
  const [trackWidth, setTrackWidth] = useState(300);
  const exitedRef = useRef(false);
  const canSkipRef = useRef(false);
  const minDoneRef = useRef(false);
  const readyRef = useRef(ready);

  const containerOpacity = useRef(new Animated.Value(1)).current;
  const containerScale = useRef(new Animated.Value(1)).current;
  const logoScale = useRef(new Animated.Value(0.72)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const ringScale = useRef(new Animated.Value(0.86)).current;
  const ringOpacity = useRef(new Animated.Value(0)).current;
  const copyOpacity = useRef(new Animated.Value(0)).current;
  const copyY = useRef(new Animated.Value(18)).current;
  const metricsOpacity = useRef(new Animated.Value(0)).current;
  const metricsY = useRef(new Animated.Value(14)).current;
  const progress = useRef(new Animated.Value(0)).current;
  const footerOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    readyRef.current = ready;
  }, [ready]);

  const dismiss = () => {
    if (exitedRef.current) return;
    exitedRef.current = true;
    Animated.parallel([
      Animated.timing(containerOpacity, {
        toValue: 0,
        duration: 420,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(containerScale, {
        toValue: 1.035,
        duration: 420,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start(() => {
      onFinish?.();
    });
  };

  useEffect(() => {
    Animated.sequence([
      Animated.parallel([
        Animated.spring(logoScale, {
          toValue: 1,
          friction: 7,
          tension: 52,
          useNativeDriver: true,
        }),
        Animated.timing(logoOpacity, {
          toValue: 1,
          duration: 380,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(ringOpacity, {
          toValue: 1,
          duration: 480,
          useNativeDriver: true,
        }),
        Animated.spring(ringScale, {
          toValue: 1,
          friction: 8,
          tension: 42,
          useNativeDriver: true,
        }),
      ]),
      Animated.stagger(120, [
        Animated.parallel([
          Animated.timing(copyOpacity, {
            toValue: 1,
            duration: 440,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          }),
          Animated.timing(copyY, {
            toValue: 0,
            duration: 440,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          }),
        ]),
        Animated.parallel([
          Animated.timing(metricsOpacity, {
            toValue: 1,
            duration: 400,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          }),
          Animated.timing(metricsY, {
            toValue: 0,
            duration: 400,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          }),
        ]),
        Animated.timing(footerOpacity, {
          toValue: 1,
          duration: 340,
          useNativeDriver: true,
        }),
      ]),
    ]).start();

    Animated.timing(progress, {
      toValue: 1,
      duration: MIN_DISPLAY_MS - 200,
      easing: Easing.inOut(Easing.cubic),
      useNativeDriver: true,
    }).start();

    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(ringScale, {
          toValue: 1.07,
          duration: 1300,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(ringScale, {
          toValue: 1,
          duration: 1300,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]),
    );
    const pulseStartTimer = setTimeout(() => pulseLoop.start(), 520);

    const skipTimer = setTimeout(() => {
      canSkipRef.current = true;
    }, SKIP_UNLOCK_MS);

    const minTimer = setTimeout(() => {
      minDoneRef.current = true;
      if (readyRef.current) dismiss();
    }, MIN_DISPLAY_MS);

    const maxTimer = setTimeout(() => {
      dismiss();
    }, MAX_WAIT_MS);

    return () => {
      pulseLoop.stop();
      clearTimeout(pulseStartTimer);
      clearTimeout(skipTimer);
      clearTimeout(minTimer);
      clearTimeout(maxTimer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (ready && minDoneRef.current) {
      dismiss();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  return (
    <Animated.View
      onLayout={onLayoutReady}
      style={[
        styles.overlay,
        {
          opacity: containerOpacity,
          transform: [{ scale: containerScale }],
        },
      ]}
    >
      <StatusBar barStyle="light-content" backgroundColor="#070B12" translucent />

      {/* Subtle ambient depth glows matching the logo's gold & teal tones */}
      <View pointerEvents="none" style={styles.glowAmber} />
      <View pointerEvents="none" style={styles.glowTeal} />

      <Pressable
        style={[
          styles.pressArea,
          {
            paddingTop: Math.max(insets.top + 28, 52),
            paddingBottom: Math.max(insets.bottom + 24, 40),
          },
        ]}
        onPress={() => {
          if (canSkipRef.current) dismiss();
        }}
        accessibilityRole="button"
        accessibilityLabel="Skip splash screen"
      >
        <View style={styles.topTagWrap}>
          <Text style={styles.topTag}>SRINAGAR · KASHMIR · EST. 2012</Text>
        </View>

        <View style={styles.centerBlock}>
          <View style={styles.logoStage}>
            <Animated.View
              pointerEvents="none"
              style={[
                styles.outerHalo,
                {
                  opacity: ringOpacity,
                  transform: [{ scale: ringScale }],
                },
              ]}
            />
            <Animated.View
              style={[
                styles.logoRing,
                {
                  opacity: logoOpacity,
                  transform: [{ scale: logoScale }],
                },
              ]}
            >
              <Image
                source={LOGO_SOURCE}
                fadeDuration={0}
                resizeMode="contain"
                style={styles.logoImg}
                accessibilityLabel="Cutting Edge Enterprises logo"
              />
            </Animated.View>
          </View>

          <Animated.View
            style={[
              styles.copyBlock,
              {
                opacity: copyOpacity,
                transform: [{ translateY: copyY }],
              },
            ]}
          >
            <Text style={styles.firmName}>Cutting Edge Enterprises</Text>
            <Text style={styles.headline}>
              Precision Hardware.{"\n"}Trusted Procurement.
            </Text>
            <Text style={styles.subtext}>
              Genuine OEM computing, printing, power &amp; turnkey IT services — backed by GST invoicing, GeM compliance &amp; 24-hour SLA support.
            </Text>
          </Animated.View>

          <Animated.View
            style={[
              styles.metricsStrip,
              {
                opacity: metricsOpacity,
                transform: [{ translateY: metricsY }],
              },
            ]}
          >
            <View style={styles.metricCell}>
              <Text style={styles.metricVal}>100%</Text>
              <Text style={styles.metricLabel}>Genuine OEM</Text>
            </View>
            <View style={styles.metricDivider} />
            <View style={styles.metricCell}>
              <Text style={styles.metricVal}>GeM</Text>
              <Text style={styles.metricLabel}>Authorized</Text>
            </View>
            <View style={styles.metricDivider} />
            <View style={styles.metricCell}>
              <Text style={styles.metricVal}>40+</Text>
              <Text style={styles.metricLabel}>Institutions</Text>
            </View>
          </Animated.View>
        </View>

        <Animated.View style={[styles.footerBlock, { opacity: footerOpacity }]}>
          <View
            style={styles.progressTrack}
            onLayout={(e) => {
              const w = e.nativeEvent.layout.width;
              if (w > 0) setTrackWidth(w);
            }}
          >
            <Animated.View
              style={[
                styles.progressFill,
                {
                  transform: [
                    {
                      translateX: progress.interpolate({
                        inputRange: [0, 1],
                        outputRange: [-trackWidth, 0],
                      }),
                    },
                  ],
                },
              ]}
            />
          </View>
          <View style={styles.footerRow}>
            <Text style={styles.footerCaption}>
              Preparing your enterprise catalogue
            </Text>
            <Text style={styles.skipText}>Tap to enter</Text>
          </View>
        </Animated.View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "#070B12",
    zIndex: 999,
    elevation: 999,
  },
  glowAmber: {
    position: "absolute",
    top: -110,
    left: -90,
    width: 340,
    height: 340,
    borderRadius: 170,
    backgroundColor: "rgba(217, 119, 6, 0.16)",
  },
  glowTeal: {
    position: "absolute",
    bottom: -120,
    right: -80,
    width: 360,
    height: 360,
    borderRadius: 180,
    backgroundColor: "rgba(13, 148, 136, 0.16)",
  },
  pressArea: {
    flex: 1,
    paddingHorizontal: 28,
    justifyContent: "space-between",
  },
  topTagWrap: {
    alignItems: "center",
  },
  topTag: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.8,
    color: "#F5B041",
    opacity: 0.92,
  },
  centerBlock: {
    alignItems: "center",
    gap: 26,
  },
  logoStage: {
    width: 176,
    height: 176,
    alignItems: "center",
    justifyContent: "center",
  },
  outerHalo: {
    position: "absolute",
    width: 172,
    height: 172,
    borderRadius: 86,
    borderWidth: 1,
    borderColor: "rgba(245, 176, 65, 0.34)",
    backgroundColor: "rgba(15, 118, 110, 0.12)",
  },
  logoRing: {
    width: 138,
    height: 138,
    borderRadius: 69,
    padding: 5,
    backgroundColor: "rgba(255, 255, 255, 0.06)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.14)",
    alignItems: "center",
    justifyContent: "center",
  },
  logoImg: {
    width: 126,
    height: 126,
    borderRadius: 63,
  },
  copyBlock: {
    alignItems: "center",
    gap: 10,
  },
  firmName: {
    fontSize: 13.5,
    fontWeight: "700",
    letterSpacing: 0.6,
    color: "#5EEAD4",
  },
  headline: {
    fontSize: 30,
    fontWeight: "800",
    lineHeight: 36,
    letterSpacing: -0.6,
    color: "#FFFFFF",
    textAlign: "center",
  },
  subtext: {
    fontSize: 14,
    lineHeight: 21,
    color: "rgba(226, 232, 240, 0.78)",
    textAlign: "center",
    maxWidth: 320,
    marginTop: 2,
  },
  metricsStrip: {
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
    maxWidth: 332,
    paddingVertical: 14,
    borderRadius: 16,
    backgroundColor: "rgba(255, 255, 255, 0.05)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.1)",
  },
  metricCell: {
    flex: 1,
    alignItems: "center",
    gap: 2,
  },
  metricDivider: {
    width: 1,
    height: 28,
    backgroundColor: "rgba(255, 255, 255, 0.12)",
  },
  metricVal: {
    fontSize: 17,
    fontWeight: "800",
    color: "#FFFFFF",
    fontVariant: ["tabular-nums"],
  },
  metricLabel: {
    fontSize: 11,
    fontWeight: "600",
    color: "rgba(203, 213, 225, 0.75)",
  },
  footerBlock: {
    gap: 10,
  },
  progressTrack: {
    width: "100%",
    height: 3,
    borderRadius: 2,
    overflow: "hidden",
    backgroundColor: "rgba(255, 255, 255, 0.12)",
  },
  progressFill: {
    width: "100%",
    height: "100%",
    backgroundColor: "#F5B041",
  },
  footerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  footerCaption: {
    fontSize: 12,
    color: "rgba(203, 213, 225, 0.68)",
  },
  skipText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#F5B041",
  },
});
