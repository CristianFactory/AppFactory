import { Trash2 } from "lucide-react-native";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
import { RecentActivityList } from "@/components/factory/RecentActivityList";
import { ScreenContainer } from "@/components/factory/ScreenContainer";
import { radius, spacing } from "@/constants/theme";
import { useApp } from "@/features/app-state";

export default function HistoryScreen() {
  const { state, colors, t, clearHistory } = useApp();
  const hasHistory = state.history.length > 0;

  const handleClear = () => {
    Alert.alert(t("clearHistory"), t("confirmClear"), [
      { text: "OK", style: "destructive", onPress: clearHistory },
      { text: "✕", style: "cancel" },
    ]);
  };

  return (
    <ScreenContainer>
      <View>
        <Text style={[styles.eyebrow, { color: colors.primary }]}>{t("space")}</Text>
        <Text style={[styles.title, { color: colors.foreground }]}>
          {t("history")}
        </Text>
        <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
          {t("historySubtitle")}
        </Text>
      </View>

      <View style={styles.toolbar}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
          {t("recent")}
        </Text>
        <Pressable
          accessibilityRole="button"
          disabled={!hasHistory}
          onPress={handleClear}
          style={({ pressed }) => [
            styles.clearButton,
            {
              backgroundColor: pressed ? colors.surfaceMuted : colors.surface,
              borderColor: colors.border,
              opacity: hasHistory ? 1 : 0.45,
            },
          ]}
        >
          <Trash2 size={14} color={colors.destructive} strokeWidth={1.8} />
          <Text style={[styles.clearText, { color: colors.destructive }]}>
            {t("clearHistory")}
          </Text>
        </Pressable>
      </View>

      <RecentActivityList />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  eyebrow: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.4,
    textTransform: "uppercase",
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    marginTop: spacing.sm,
  },
  subtitle: {
    fontSize: 14,
    marginTop: spacing.xs,
  },
  toolbar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "600",
  },
  clearButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
  },
  clearText: {
    fontSize: 12,
    fontWeight: "600",
  },
});
