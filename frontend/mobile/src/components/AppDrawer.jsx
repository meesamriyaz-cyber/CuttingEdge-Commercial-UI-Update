import { useEffect, useRef, useState } from "react";
import {
  Animated,
  BackHandler,
  Dimensions,
  PanResponder,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  ChevronRight,
  FileText,
  Heart,
  Home,
  LogIn,
  LogOut,
  MapPin,
  Monitor,
  Moon,
  Package,
  ShoppingCart,
  Sun,
  User,
  Wrench,
  X,
} from "lucide-react-native";
import { BrandLogo } from "@/components/BrandLogo";
import { useAuthStore } from "@/store/authStore";
import { useCartStore } from "@/store/cartStore";
import { useUIStore } from "@/store/uiStore";
import { useAppTheme } from "@/theme/colors";

const DRAWER_WIDTH = Math.min(316, Dimensions.get("window").width * 0.84);

function DrawerRow({ icon: Icon, label, badge, onPress, colors, animValue, index }) {
  const translateX = animValue.interpolate({
    inputRange: [0, 1],
    outputRange: [-18 - index * 5, 0],
  });

  return (
    <Animated.View
      style={{
        opacity: animValue,
        transform: [{ translateX }],
      }}
    >
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [
          styles.row,
          { backgroundColor: pressed ? colors.surfaceElevated : "transparent" },
        ]}
      >
        <View style={[styles.rowIconWrap, { backgroundColor: colors.surfaceElevated }]}>
          <Icon size={18} color={colors.accent} />
        </View>
        <Text style={[styles.rowLabel, { color: colors.text }]} numberOfLines={1}>
          {label}
        </Text>
        {badge ? (
          <Text style={[styles.rowBadge, { color: colors.accent }]}>{badge}</Text>
        ) : (
          <ChevronRight size={16} color={colors.muted} />
        )}
      </Pressable>
    </Animated.View>
  );
}

export function AppDrawer() {
  const { colors, themeMode } = useAppTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const drawerOpen = useUIStore((s) => s.drawerOpen);
  const closeDrawer = useUIStore((s) => s.closeDrawer);
  const setThemeMode = useUIStore((s) => s.setThemeMode);

  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const resetLocalCart = useCartStore((s) => s.resetLocal);
  const cartCount = useCartStore((s) =>
    s.items.reduce((sum, item) => sum + Number(item.quantity || 0), 0),
  );

  const [mounted, setMounted] = useState(drawerOpen);
  const mountedRef = useRef(drawerOpen);
  const slideX = useRef(new Animated.Value(-DRAWER_WIDTH)).current;
  const backdrop = useRef(new Animated.Value(0)).current;
  const itemsAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (drawerOpen) {
      if (!mountedRef.current) {
        mountedRef.current = true;
        setMounted(true);
      }
      slideX.stopAnimation();
      backdrop.stopAnimation();
      itemsAnim.stopAnimation();
      itemsAnim.setValue(0);
      Animated.parallel([
        Animated.spring(slideX, {
          toValue: 0,
          speed: 18,
          bounciness: 3,
          useNativeDriver: true,
        }),
        Animated.timing(backdrop, {
          toValue: 1,
          duration: 240,
          useNativeDriver: true,
        }),
        Animated.timing(itemsAnim, {
          toValue: 1,
          duration: 320,
          delay: 70,
          useNativeDriver: true,
        }),
      ]).start();
    } else if (mountedRef.current) {
      slideX.stopAnimation();
      backdrop.stopAnimation();
      itemsAnim.stopAnimation();
      Animated.parallel([
        Animated.timing(slideX, {
          toValue: -DRAWER_WIDTH,
          duration: 220,
          useNativeDriver: true,
        }),
        Animated.timing(backdrop, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(itemsAnim, {
          toValue: 0,
          duration: 140,
          useNativeDriver: true,
        }),
      ]).start(({ finished }) => {
        if (finished) {
          mountedRef.current = false;
          setMounted(false);
        }
      });
    }
  }, [drawerOpen, slideX, backdrop, itemsAnim]);

  useEffect(() => {
    if (!drawerOpen) return;
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      closeDrawer();
      return true;
    });
    return () => sub.remove();
  }, [drawerOpen, closeDrawer]);

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) => g.dx < -8 && Math.abs(g.dy) < 28,
      onPanResponderMove: (_, g) => {
        if (g.dx < 0) {
          slideX.setValue(Math.max(-DRAWER_WIDTH, g.dx));
          backdrop.setValue(Math.max(0, 1 + g.dx / DRAWER_WIDTH));
        }
      },
      onPanResponderRelease: (_, g) => {
        if (g.dx < -DRAWER_WIDTH * 0.28 || g.vx < -0.6) {
          closeDrawer();
        } else {
          Animated.parallel([
            Animated.spring(slideX, {
              toValue: 0,
              speed: 18,
              bounciness: 3,
              useNativeDriver: true,
            }),
            Animated.timing(backdrop, {
              toValue: 1,
              duration: 180,
              useNativeDriver: true,
            }),
          ]).start();
        }
      },
    }),
  ).current;

  const navigate = (path) => {
    closeDrawer();
    setTimeout(() => {
      router.push(path);
    }, 90);
  };

  if (!mounted) return null;

  const initials = user?.name
    ? user.name
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((p) => p[0].toUpperCase())
        .join("")
    : "";

  const exploreItems = [
    { icon: Home, label: "Home", route: "/(tabs)" },
    { icon: Package, label: "Products", route: "/(tabs)/products" },
    { icon: Wrench, label: "Services", route: "/(tabs)/services" },
    {
      icon: ShoppingCart,
      label: "Cart",
      route: "/(tabs)/cart",
      badge: cartCount > 0 ? String(cartCount) : null,
    },
  ];

  const accountItems = user
    ? [
        ...(user.clientType === "PRIVATE"
          ? [
              { icon: Package, label: "My Orders", route: "/orders" },
              { icon: MapPin, label: "Saved Addresses", route: "/addresses" },
              { icon: Heart, label: "Wishlist", route: "/wishlist" },
            ]
          : []),
        { icon: FileText, label: "Quotes & Enquiries", route: "/quotes" },
        { icon: User, label: "Account Settings", route: "/(tabs)/account" },
      ]
    : [{ icon: User, label: "Account", route: "/(tabs)/account" }];

  const themeOptions = [
    { key: "light", label: "Light", icon: Sun },
    { key: "dark", label: "Dark", icon: Moon },
    { key: "system", label: "Auto", icon: Monitor },
  ];

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      <Animated.View
        style={[
          styles.backdrop,
          { backgroundColor: colors.scrim, opacity: backdrop },
        ]}
      >
        <Pressable style={StyleSheet.absoluteFill} onPress={closeDrawer} />
      </Animated.View>

      <Animated.View
        {...panResponder.panHandlers}
        style={[
          styles.drawer,
          {
            width: DRAWER_WIDTH,
            backgroundColor: colors.surface,
            borderRightColor: colors.border,
            paddingTop: Math.max(insets.top + 12, 24),
            paddingBottom: Math.max(insets.bottom + 14, 22),
            transform: [{ translateX: slideX }],
          },
        ]}
      >
        <View style={[styles.brandRow, { borderBottomColor: colors.border }]}>
          <BrandLogo size={36} color={colors.accent} bg={colors.accentSoft} />
          <View style={{ flex: 1 }}>
            <Text
              style={[styles.brandTitle, { color: colors.text }]}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.8}
            >
              Cutting Edge Enterprises
            </Text>
            <Text style={[styles.brandSub, { color: colors.muted }]} numberOfLines={1}>
              Srinagar · Enterprise Commerce
            </Text>
          </View>
          <Pressable
            onPress={closeDrawer}
            hitSlop={10}
            style={[styles.closeBtn, { backgroundColor: colors.surfaceElevated }]}
            accessibilityLabel="Close menu"
          >
            <X size={18} color={colors.text} />
          </Pressable>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollBody}
        >
          {user ? (
            <View
              style={[
                styles.userCard,
                { backgroundColor: colors.surfaceElevated },
              ]}
            >
              <View style={[styles.avatar, { backgroundColor: colors.accentSoft }]}>
                <Text style={[styles.avatarText, { color: colors.accent }]}>
                  {initials || "CE"}
                </Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.userName, { color: colors.text }]} numberOfLines={1}>
                  {user.name}
                </Text>
                <Text style={[styles.userEmail, { color: colors.muted }]} numberOfLines={1}>
                  {user.email}
                </Text>
              </View>
            </View>
          ) : null}

          <View style={styles.section}>
            <Text style={[styles.sectionLabel, { color: colors.muted }]}>Browse</Text>
            {exploreItems.map((item, idx) => (
              <DrawerRow
                key={item.route}
                icon={item.icon}
                label={item.label}
                badge={item.badge}
                onPress={() => navigate(item.route)}
                colors={colors}
                animValue={itemsAnim}
                index={idx}
              />
            ))}
          </View>

          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          <View style={styles.section}>
            <Text style={[styles.sectionLabel, { color: colors.muted }]}>Your Space</Text>
            {accountItems.map((item, idx) => (
              <DrawerRow
                key={item.route}
                icon={item.icon}
                label={item.label}
                onPress={() => navigate(item.route)}
                colors={colors}
                animValue={itemsAnim}
                index={idx + 3}
              />
            ))}
          </View>

          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          <View style={styles.section}>
            <Text style={[styles.sectionLabel, { color: colors.muted }]}>Appearance</Text>
            <View
              style={[
                styles.themeSwitch,
                { backgroundColor: colors.surfaceElevated },
              ]}
            >
              {themeOptions.map((opt) => {
                const Icon = opt.icon;
                const active = themeMode === opt.key;
                return (
                  <Pressable
                    key={opt.key}
                    onPress={() => void setThemeMode(opt.key)}
                    style={[
                      styles.themeOption,
                      active && { backgroundColor: colors.surface },
                    ]}
                  >
                    <Icon size={14} color={active ? colors.accent : colors.muted} />
                    <Text
                      style={[
                        styles.themeLabel,
                        { color: active ? colors.text : colors.muted },
                      ]}
                    >
                      {opt.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </ScrollView>

        <View style={[styles.bottomBar, { borderTopColor: colors.border }]}>
          {user ? (
            <Pressable
              onPress={() => {
                closeDrawer();
                resetLocalCart();
                void logout();
              }}
              style={[styles.authBtn, { backgroundColor: colors.dangerSoft }]}
            >
              <LogOut size={17} color={colors.danger} />
              <Text style={[styles.authBtnText, { color: colors.danger }]}>Sign out</Text>
            </Pressable>
          ) : (
            <Pressable
              onPress={() => navigate("/login")}
              style={[styles.authBtn, { backgroundColor: colors.accent }]}
            >
              <LogIn size={17} color={colors.accentText} />
              <Text style={[styles.authBtnText, { color: colors.accentText }]}>Sign in</Text>
            </Pressable>
          )}
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  drawer: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    borderRightWidth: StyleSheet.hairlineWidth,
    borderTopRightRadius: 24,
    borderBottomRightRadius: 24,
    shadowColor: "#000",
    shadowOpacity: 0.35,
    shadowRadius: 24,
    shadowOffset: { width: 8, height: 0 },
    elevation: 18,
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 18,
    paddingBottom: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  brandTitle: {
    fontSize: 14.5,
    fontWeight: "700",
    letterSpacing: -0.3,
  },
  brandSub: {
    fontSize: 11,
    marginTop: 1,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
  },
  scrollBody: {
    padding: 16,
    gap: 14,
  },
  userCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 12,
    borderRadius: 16,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    fontSize: 14,
    fontWeight: "800",
  },
  userName: {
    fontSize: 14,
    fontWeight: "700",
  },
  userEmail: {
    fontSize: 12,
  },
  section: {
    gap: 4,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: "600",
    paddingHorizontal: 8,
    marginBottom: 4,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 8,
    paddingVertical: 10,
    borderRadius: 14,
    minHeight: 48,
  },
  rowIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  rowLabel: {
    flex: 1,
    fontSize: 15,
    fontWeight: "600",
  },
  rowBadge: {
    fontSize: 13,
    fontWeight: "800",
    fontVariant: ["tabular-nums"],
    paddingRight: 4,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginHorizontal: 8,
  },
  themeSwitch: {
    flexDirection: "row",
    padding: 4,
    borderRadius: 14,
    gap: 4,
  },
  themeOption: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 9,
    borderRadius: 10,
  },
  themeLabel: {
    fontSize: 12,
    fontWeight: "600",
  },
  bottomBar: {
    paddingHorizontal: 16,
    paddingTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  authBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 13,
    borderRadius: 14,
    minHeight: 48,
  },
  authBtnText: {
    fontSize: 15,
    fontWeight: "700",
  },
});
