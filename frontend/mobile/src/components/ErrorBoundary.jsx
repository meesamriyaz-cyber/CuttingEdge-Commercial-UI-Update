import React from "react";
import { Appearance, Pressable, StyleSheet, Text, View } from "react-native";
import { AlertTriangle, RotateCcw } from "lucide-react-native";
import { palette } from "@/theme/colors";

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    if (__DEV__) {
      console.error("[ErrorBoundary]", error, info?.componentStack);
    }
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
    if (typeof this.props.onReset === "function") {
      this.props.onReset();
    }
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    const scheme = Appearance.getColorScheme() === "light" ? "light" : "dark";
    const colors = palette[scheme];
    const message =
      this.state.error?.message && typeof this.state.error.message === "string"
        ? this.state.error.message
        : "An unexpected error occurred while rendering this screen.";

    return (
      <View style={[styles.root, { backgroundColor: colors.bg }]}>
        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View style={[styles.iconWrap, { backgroundColor: colors.dangerSoft }]}>
            <AlertTriangle size={28} color={colors.danger} />
          </View>
          <Text style={[styles.title, { color: colors.text }]}>
            Something went wrong
          </Text>
          <Text
            style={[styles.message, { color: colors.muted }]}
            numberOfLines={4}
          >
            {message}
          </Text>
          <Pressable
            onPress={this.handleReset}
            style={({ pressed }) => [
              styles.btn,
              {
                backgroundColor: colors.accent,
                opacity: pressed ? 0.85 : 1,
              },
            ]}
            accessibilityRole="button"
            accessibilityLabel="Try again"
          >
            <RotateCcw size={16} color={colors.accentText} />
            <Text style={[styles.btnText, { color: colors.accentText }]}>
              Try again
            </Text>
          </Pressable>
        </View>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  card: {
    width: "100%",
    maxWidth: 380,
    borderRadius: 20,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 24,
    alignItems: "center",
    gap: 12,
  },
  iconWrap: {
    width: 56,
    height: 56,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  title: {
    fontSize: 20,
    fontWeight: "800",
    letterSpacing: -0.3,
    textAlign: "center",
  },
  message: {
    fontSize: 13.5,
    lineHeight: 20,
    textAlign: "center",
  },
  btn: {
    marginTop: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 13,
    paddingHorizontal: 22,
    borderRadius: 14,
    minHeight: 48,
    width: "100%",
  },
  btnText: {
    fontSize: 15,
    fontWeight: "700",
  },
});
