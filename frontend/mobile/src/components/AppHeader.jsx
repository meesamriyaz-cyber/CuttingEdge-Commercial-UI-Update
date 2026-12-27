import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { ArrowLeft, Menu } from "lucide-react-native";
import { useUIStore } from "@/store/uiStore";
import { useAppTheme } from "@/theme/colors";

export function AppHeader({ title, showBack = false, rightAction = null, transparent = false }) {
  const { colors } = useAppTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const openDrawer = useUIStore((s) => s.openDrawer);

  return (
    <View
      style={[
        styles.wrapper,
        {
          paddingTop: insets.top + 6,
          backgroundColor: transparent ? "transparent" : colors.surfaceGlass,
          borderBottomColor: transparent ? "transparent" : colors.border,
          borderBottomWidth: transparent ? 0 : StyleSheet.hairlineWidth,
        },
      ]}
    >
      <View style={styles.row}>
        <Pressable
          onPress={showBack ? () => router.back() : openDrawer}
          hitSlop={8}
          style={[
            styles.iconBtn,
            { backgroundColor: transparent ? colors.scrim : colors.surfaceElevated },
          ]}
          accessibilityLabel={showBack ? "Go back" : "Open menu"}
        >
          {showBack ? (
            <ArrowLeft size={20} color={transparent ? "#FFFFFF" : colors.text} />
          ) : (
            <Menu size={20} color={transparent ? "#FFFFFF" : colors.text} />
          )}
        </Pressable>

        <Text
          style={[
            styles.title,
            { color: transparent ? "#FFFFFF" : colors.text },
          ]}
          numberOfLines={1}
        >
          {title}
        </Text>

        <View style={styles.rightSlot}>{rightAction}</View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    paddingHorizontal: 16,
    paddingBottom: 10,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    minHeight: 44,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    flex: 1,
    fontSize: 17,
    fontWeight: "700",
    letterSpacing: -0.2,
    textAlign: "center",
  },
  rightSlot: {
    minWidth: 40,
    height: 40,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: 8,
  },
});
