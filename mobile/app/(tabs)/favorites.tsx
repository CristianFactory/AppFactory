import { useRouter } from "expo-router";
import { Star } from "lucide-react-native";
import { StyleSheet, Text, View } from "react-native";
import { EmptyState } from "@/components/factory/EmptyState";
import { ScreenContainer } from "@/components/factory/ScreenContainer";
import { TargetCard } from "@/components/factory/TargetCard";
import { appConfig } from "@/config/app";
import { spacing } from "@/constants/theme";
import { useApp } from "@/features/app-state";
import { getToolById } from "@/features/tools/registry";

export default function FavoritesScreen() {
  const router = useRouter();
  const { state, colors, t, visit } = useApp();

  const items = state.favorites.filter(
    (id) =>
      (appConfig.sections as readonly string[]).includes(id) ||
      Boolean(getToolById(id)),
  );

  return (
    <ScreenContainer>
      <View>
        <Text style={[styles.eyebrow, { color: colors.primary }]}>{t("space")}</Text>
        <Text style={[styles.title, { color: colors.foreground }]}>
          {t("favorites")}
        </Text>
        <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
          {t("favoritesSubtitle")}
        </Text>
      </View>

      {items.length > 0 ? (
        <View style={styles.list}>
          {items.map((id) => (
            <TargetCard key={id} target={id} />
          ))}
        </View>
      ) : (
        <EmptyState
          icon={<Star size={22} color={colors.primary} strokeWidth={1.6} />}
          title={t("emptyFavorites")}
          body={t("emptyFavoritesBody")}
          actionLabel={t("backHome")}
          onAction={() => {
            visit("home");
            router.navigate("/(tabs)");
          }}
        />
      )}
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
  list: {
    gap: spacing.md,
  },
});
