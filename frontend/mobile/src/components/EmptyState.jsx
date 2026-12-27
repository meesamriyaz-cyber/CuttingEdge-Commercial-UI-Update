import { StyleSheet, Text, View } from "react-native";
import { ScalePressable } from "@/components/Motion";

export function EmptyState({ icon: Icon, title, description, actionLabel, onAction, colors }) {
  return (
    <View style={styles.container}>
      {Icon ? (
        <View
          style={[
            styles.iconWrap,
            { backgroundColor: colors.surfaceElevated },
          ]}
        >
          <Icon size={26} color={colors.muted} />
        </View>
      ) : null}
      <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
      {description ? (
        <Text style={[styles.desc, { color: colors.muted }]}>{description}</Text>
      ) : null}
      {actionLabel && onAction ? (
        <ScalePressable
          onPress={onAction}
          style={[styles.btn, { backgroundColor: colors.accent }]}
        >
          <Text style={[styles.btnText, { color: colors.accentText }]}>
            {actionLabel}
          </Text>
        </ScalePressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 32,
    paddingVertical: 56,
    gap: 10,
  },
  iconWrap: {
    width: 60,
    height: 60,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
    textAlign: "center",
  },
  desc: {
    fontSize: 14,
    lineHeight: 20,
    textAlign: "center",
  },
  btn: {
    marginTop: 8,
    paddingHorizontal: 26,
    paddingVertical: 13,
    borderRadius: 14,
    minHeight: 46,
    justifyContent: "center",
  },
  btnText: {
    fontSize: 14,
    fontWeight: "700",
  },
});
