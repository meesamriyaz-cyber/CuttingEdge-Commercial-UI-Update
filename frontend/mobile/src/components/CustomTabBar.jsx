import { useEffect, useRef, useState } from "react";
import { Animated, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Home, Package, ShoppingCart, User, Wrench } from "lucide-react-native";
import { AnimatedBadge } from "@/components/Motion";
import { useCartStore } from "@/store/cartStore";
import { useAppTheme } from "@/theme/colors";

const ICON_MAP = {
  index: Home,
  products: Package,
  cart: ShoppingCart,
  services: Wrench,
  account: User,
};

function TabItem({ route, label, focused, onPress, colors, cartCount }) {
  const Icon = ICON_MAP[route.name] || Home;
  const scale = useRef(new Animated.Value(focused ? 1.08 : 1)).current;

  useEffect(() => {
    Animated.spring(scale, {
      toValue: focused ? 1.08 : 1,
      speed: 24,
      bounciness: 10,
      useNativeDriver: true,
    }).start();
  }, [focused, scale]);

  return (
    <Pressable
      onPress={onPress}
      style={styles.tabItem}
      accessibilityRole="tab"
      accessibilityState={{ selected: focused }}
      accessibilityLabel={label}
    >
      <Animated.View style={[styles.iconWrap, { transform: [{ scale }] }]}>
        <Icon
          size={21}
          color={focused ? colors.accent : colors.muted}
          strokeWidth={focused ? 2.4 : 1.9}
        />
        {route.name === "cart" ? <AnimatedBadge count={cartCount} colors={colors} /> : null}
      </Animated.View>
      <Text
        style={[
          styles.label,
          {
            color: focused ? colors.accent : colors.muted,
            fontWeight: focused ? "700" : "500",
          },
        ]}
        numberOfLines={1}
      >
        {label}
      </Text>
    </Pressable>
  );
}

export function CustomTabBar({ state, descriptors, navigation }) {
  const { colors } = useAppTheme();
  const insets = useSafeAreaInsets();
  const cartCount = useCartStore((s) =>
    s.items.reduce((sum, item) => sum + Number(item.quantity || 0), 0),
  );

  const count = state.routes.length;
  const indicatorAnim = useRef(new Animated.Value(state.index)).current;
  const [barWidth, setBarWidth] = useState(0);

  useEffect(() => {
    Animated.spring(indicatorAnim, {
      toValue: state.index,
      speed: 20,
      bounciness: 6,
      useNativeDriver: true,
    }).start();
  }, [state.index, indicatorAnim]);

  const tabWidth = barWidth > 0 ? barWidth / count : 0;

  return (
    <View
      style={[
        styles.outer,
        {
          backgroundColor: colors.surfaceGlass,
          borderTopColor: colors.border,
          paddingBottom: Math.max(insets.bottom, 8),
        },
      ]}
    >
      <View
        style={styles.inner}
        onLayout={(e) => {
          const w = e.nativeEvent.layout.width;
          if (w > 0 && w !== barWidth) setBarWidth(w);
        }}
      >
        {tabWidth > 0 ? (
          <Animated.View
            style={[
              styles.activeIndicator,
              {
                width: tabWidth - 16,
                backgroundColor: colors.accentSoft,
                transform: [
                  {
                    translateX: indicatorAnim.interpolate({
                      inputRange: state.routes.map((_, i) => i),
                      outputRange: state.routes.map((_, i) => i * tabWidth + 8),
                    }),
                  },
                ],
              },
            ]}
          />
        ) : null}

        {state.routes.map((route, index) => {
          const { options } = descriptors[route.key];
          const label = options.title ?? route.name;
          const focused = state.index === index;

          const onPress = () => {
            const event = navigation.emit({
              type: "tabPress",
              target: route.key,
              canPreventDefault: true,
            });
            if (!focused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          return (
            <TabItem
              key={route.key}
              route={route}
              label={label}
              focused={focused}
              onPress={onPress}
              colors={colors}
              cartCount={cartCount}
            />
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: 6,
    paddingHorizontal: 8,
  },
  inner: {
    flexDirection: "row",
    alignItems: "center",
    height: 54,
    position: "relative",
  },
  activeIndicator: {
    position: "absolute",
    top: 2,
    bottom: 2,
    left: 0,
    borderRadius: 16,
  },
  tabItem: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    height: "100%",
    gap: 2,
  },
  iconWrap: {
    position: "relative",
    width: 28,
    height: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  label: {
    fontSize: 10.5,
    letterSpacing: 0.1,
  },
});
