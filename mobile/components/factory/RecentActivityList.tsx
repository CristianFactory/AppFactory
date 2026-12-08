import { useRouter } from "expo-router";
import { ArrowRight, History } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { sectionRoutes, type Section } from "@/config/app";
import { radius, spacing } from "@/constants/theme";
import { useApp } from "@/features/app-state";
import { getToolById } from "@/features/tools/registry";
import { EmptyState } from "./EmptyState";
import { renderTargetIcon } from "./TargetCard";

export function RecentActivityList({ limit }: { limit?: number }) {
  const router = useRouter();
  const { state, colors, t, visit } = useApp();

  const validHistory = state.history.filter((item) => {
    const isSection =
      item.section === "home" ||
      item.section === "favorites" ||
      item.section === "history" ||
      item.section === "settings";
    return isSection || Boolean(getToolById(item.section));
  });

  const items = limit ? validHistory.slice(0, limit) : validHistory;

  if (!items.length) {
    return (
      <EmptyState
        icon={<History size={22} color={colors.primary} strokeWidth={1.6} />}
        title={t("emptyHistory")}
        body={t("emptyHistoryBody")}
      />
    );
  }

  return (
    <View
      style={[
        styles.list,
        { backgroundColor: colors.surface, borderColor: colors.border },
      ]}
    >
      {items.map((item, idx) => {
        const tool = getToolById(item.section);
        const label = tool
          ? tool.title[state.language]
          : t(item.section as Section);

        const formattedTime = new Intl.DateTimeFormat(state.language, {
          day: "numeric",
          month: "short",
          hour: "2-digit",
          minute: "2-digit",
        }).format(item.timestamp);

        return (
          <Pressable
            key={`${item.timestamp}-${idx}`}
            accessibilityRole="button"
            onPress={() => {
              visit(item.section);
              if (tool) {
                router.push({ pathname: "/tool/[id]", params: { id: tool.id } });
              } else {
                router.navigate(sectionRoutes[item.section as Section]);
              }
            }}
            style={({ pressed }) => [
              styles.row,
              idx > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
              pressed && { backgroundColor: colors.surfaceMuted },
            ]}
          >
            <View style={[styles.iconBadge, { backgroundColor: colors.accent }]}>
              {renderTargetIcon(item.section, colors.primary, 16)}
            </View>
            <Text style={[styles.label, { color: colors.foreground }]}>{label}</Text>
            <Text style={[styles.time, { color: colors.mutedForeground }]}>
              {formattedTime}
            </Text>
            <ArrowRight size={16} color={colors.mutedForeground} />
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    borderRadius: radius.lg,
    borderWidth: 1,
    overflow: "hidden",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md + 2,
    gap: spacing.md,
  },
  iconBadge: {
    width: 32,
    height: 32,
    borderRadius: radius.sm,
    alignItems: "center",
    justifyContent: "center",
  },
  label: {
    flex: 1,
    fontSize: 14,
    fontWeight: "500",
  },
  time: {
    fontSize: 12,
  },
});
