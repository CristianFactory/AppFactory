import { useRouter } from "expo-router";
import { Blocks, Moon, Sun } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { appConfig } from "@/config/app";
import { radius, spacing } from "@/constants/theme";
import { useApp } from "@/features/app-state";

export function AppHeader() {
  const router = useRouter();
  const { colors, resolvedTheme, t, update, visit } = useApp();
  const isDark = resolvedTheme === "dark";

  return (
    <View
      style={[
        styles.header,
        { backgroundColor: colors.surface, borderBottomColor: colors.border },
      ]}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={appConfig.name}
        onPress={() => {
          visit("home");
          router.navigate("/(tabs)");
        }}
        style={styles.brand}
      >
        <View
          style={[
            styles.brandMark,
            { backgroundColor: colors.accent, borderColor: colors.border },
          ]}
        >
          <Blocks size={20} color={colors.primary} strokeWidth={1.8} />
        </View>
        <View>
          <Text style={[styles.brandName, { color: colors.foreground }]}>
            {appConfig.name}
          </Text>
          <Text style={[styles.brandSub, { color: colors.mutedForeground }]}>
            {t("space")}
          </Text>
        </View>
      </Pressable>

      <View style={styles.rightActions}>
        <View
          style={[
            styles.devicePill,
            { backgroundColor: colors.surfaceMuted, borderColor: colors.border },
          ]}
        >
          <View style={[styles.dot, { backgroundColor: colors.primary }]} />
          <Text style={[styles.deviceText, { color: colors.mutedForeground }]}>
            {t("onDevice")}
          </Text>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={isDark ? t("light") : t("dark")}
          onPress={() => update({ theme: isDark ? "light" : "dark" })}
          style={({ pressed }) => [
            styles.themeButton,
            {
              backgroundColor: pressed ? colors.surfaceMuted : "transparent",
              borderColor: colors.border,
            },
          ]}
        >
          {isDark ? (
            <Sun size={18} color={colors.foreground} strokeWidth={1.8} />
          ) : (
            <Moon size={18} color={colors.foreground} strokeWidth={1.8} />
          )}
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  brand: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  brandMark: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  brandName: {
    fontSize: 15,
    fontWeight: "700",
    letterSpacing: 0.3,
  },
  brandSub: {
    fontSize: 10,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 1.1,
    marginTop: 1,
  },
  rightActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  devicePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: spacing.sm,
    paddingVertical: 5,
    borderRadius: radius.full,
    borderWidth: 1,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: radius.full,
  },
  deviceText: {
    fontSize: 11,
    fontWeight: "500",
  },
  themeButton: {
    width: 36,
    height: 36,
    borderRadius: radius.md,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});
