import { useRouter } from "expo-router";
import {
  ArrowUpRight,
  Compass,
  History,
  Home,
  Layers,
  Settings,
  Sparkles,
  Star,
  Wrench,
} from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { sectionRoutes, type Section } from "@/config/app";
import { radius, spacing } from "@/constants/theme";
import { useApp } from "@/features/app-state";
import type { TargetId } from "@/features/storage";
import { getToolById } from "@/features/tools/registry";

const sectionSubtitles: Record<
  Section,
  "overview" | "favoritesSubtitle" | "historySubtitle" | "settingsSubtitle"
> = {
  home: "overview",
  favorites: "favoritesSubtitle",
  history: "historySubtitle",
  settings: "settingsSubtitle",
};

export function renderTargetIcon(target: TargetId, color: string, size = 20) {
  switch (target) {
    case "home":
      return <Home size={size} color={color} strokeWidth={1.8} />;
    case "favorites":
      return <Star size={size} color={color} strokeWidth={1.8} />;
    case "history":
      return <History size={size} color={color} strokeWidth={1.8} />;
    case "settings":
      return <Settings size={size} color={color} strokeWidth={1.8} />;
    default: {
      const tool = getToolById(target);
      switch (tool?.icon) {
        case "sparkles":
          return <Sparkles size={size} color={color} strokeWidth={1.8} />;
        case "layers":
          return <Layers size={size} color={color} strokeWidth={1.8} />;
        case "compass":
          return <Compass size={size} color={color} strokeWidth={1.8} />;
        default:
          return <Wrench size={size} color={color} strokeWidth={1.8} />;
      }
    }
  }
}

function isCoreSection(target: TargetId): target is Section {
  return (
    target === "home" ||
    target === "favorites" ||
    target === "history" ||
    target === "settings"
  );
}

export function TargetCard({
  target,
  featured = false,
}: {
  target: TargetId;
  featured?: boolean;
}) {
  const router = useRouter();
  const { state, colors, t, favorite, visit } = useApp();
  const isSaved = state.favorites.includes(target);
  const tool = getToolById(target);

  const isSection = isCoreSection(target);

  const title = isSection
    ? t(target)
    : (tool?.title[state.language] ?? target);

  const subtitle = isSection
    ? t(sectionSubtitles[target])
    : (tool?.description[state.language] ?? "");

  const handleOpen = () => {
    visit(target);
    if (isSection) {
      router.navigate(sectionRoutes[target]);
    } else if (tool) {
      router.push({ pathname: "/tool/[id]", params: { id: tool.id } });
    }
  };

  return (
    <Pressable
      accessibilityRole="button"
      onPress={handleOpen}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: pressed ? colors.surfaceMuted : colors.surface,
          borderColor: featured ? colors.primary : colors.border,
          borderWidth: featured ? 1.5 : 1,
        },
      ]}
    >
      <View style={styles.topRow}>
        <View style={[styles.iconWrap, { backgroundColor: colors.accent }]}>
          {renderTargetIcon(target, colors.primary, 20)}
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={isSaved ? t("removeFavorite") : t("addFavorite")}
          accessibilityState={{ selected: isSaved }}
          hitSlop={8}
          onPress={() => favorite(target)}
          style={styles.starButton}
        >
          <Star
            size={20}
            color={isSaved ? colors.primary : colors.mutedForeground}
            fill={isSaved ? colors.primary : "transparent"}
            strokeWidth={1.8}
          />
        </Pressable>
      </View>

      <View style={styles.bottomRow}>
        <View style={styles.textGroup}>
          <Text style={[styles.title, { color: colors.foreground }]}>{title}</Text>
          {Boolean(subtitle) && (
            <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
              {subtitle}
            </Text>
          )}
        </View>
        <ArrowUpRight size={18} color={colors.mutedForeground} strokeWidth={1.8} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.lg,
    gap: spacing.lg,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  iconWrap: {
    width: 42,
    height: 42,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  starButton: {
    padding: 4,
  },
  bottomRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
  },
  textGroup: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: "600",
  },
  subtitle: {
    fontSize: 12,
    marginTop: 2,
  },
});
