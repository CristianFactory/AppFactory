import { useRouter } from "expo-router";
import { ArrowRight, Globe2, History, ShieldCheck, Star } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { RecentActivityList } from "@/components/factory/RecentActivityList";
import { ScreenContainer } from "@/components/factory/ScreenContainer";
import { TargetCard } from "@/components/factory/TargetCard";
import { appConfig } from "@/config/app";
import { radius, spacing } from "@/constants/theme";
import { useApp } from "@/features/app-state";
import { getRegisteredTools } from "@/features/tools/registry";

export default function HomeScreen() {
  const router = useRouter();
  const { state, colors, t, visit } = useApp();

  const visibleSections = appConfig.sections.filter((s) => s !== "home");
  const registeredTools = getRegisteredTools();

  return (
    <ScreenContainer>
      <View
        style={[
          styles.hero,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <Text style={[styles.eyebrow, { color: colors.primary }]}>{t("eyebrow")}</Text>
        <Text style={[styles.hello, { color: colors.mutedForeground }]}>{t("hello")}</Text>
        <Text style={[styles.headline, { color: colors.foreground }]}>
          {t("headline")}
        </Text>
        <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
          {t("subtitle")}
        </Text>
      </View>

      <View
        style={[
          styles.statsStrip,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <View style={styles.statItem}>
          <View style={[styles.statIcon, { backgroundColor: colors.accent }]}>
            <Star size={15} color={colors.primary} strokeWidth={1.8} />
          </View>
          <View>
            <Text style={[styles.statValue, { color: colors.foreground }]}>
              {state.favorites.length.toString().padStart(2, "0")}
            </Text>
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>
              {t("saved")}
            </Text>
          </View>
        </View>

        <View style={styles.statItem}>
          <View style={[styles.statIcon, { backgroundColor: colors.accent }]}>
            <History size={15} color={colors.primary} strokeWidth={1.8} />
          </View>
          <View style={styles.statTextGroup}>
            <Text numberOfLines={1} style={[styles.statValue, { color: colors.foreground }]}>
              {state.history.length.toString().padStart(2, "0")}
            </Text>
            <Text numberOfLines={1} style={[styles.statLabel, { color: colors.mutedForeground }]}>
              {t("visits")}
            </Text>
          </View>
        </View>

        <View style={styles.statItem}>
          <View style={[styles.statIcon, { backgroundColor: colors.accent }]}>
            <Globe2 size={15} color={colors.primary} strokeWidth={1.8} />
          </View>
          <View style={styles.statTextGroup}>
            <Text numberOfLines={1} style={[styles.statValue, { color: colors.foreground }]}>
              {t("languageName")}
            </Text>
            <Text numberOfLines={1} style={[styles.statLabel, { color: colors.mutedForeground }]}>
              {t("language")}
            </Text>
          </View>
        </View>
      </View>

      {registeredTools.length > 0 && (
        <View style={styles.section}>
          <View style={styles.sectionHeading}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
              {appConfig.name}
            </Text>
            <Text style={[styles.sectionCount, { color: colors.mutedForeground }]}>
              {registeredTools.length.toString().padStart(2, "0")}
            </Text>
          </View>
          <View style={styles.cardList}>
            {registeredTools.map((tool) => (
              <TargetCard key={tool.id} target={tool.id} featured />
            ))}
          </View>
        </View>
      )}

      <View style={styles.section}>
        <View style={styles.sectionHeading}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            {t("space")}
          </Text>
          <Text style={[styles.sectionCount, { color: colors.mutedForeground }]}>
            {visibleSections.length.toString().padStart(2, "0")}{" "}
            {t("sections").toLowerCase()}
          </Text>
        </View>
        <View style={styles.cardList}>
          {visibleSections.map((section) => (
            <TargetCard key={section} target={section} />
          ))}
        </View>
      </View>

      {appConfig.sections.includes("history") && (
        <View style={styles.section}>
          <View style={styles.sectionHeading}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
              {t("recent")}
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                visit("history");
                router.navigate("/(tabs)/history");
              }}
              style={styles.viewAll}
            >
              <Text style={[styles.viewAllText, { color: colors.primary }]}>
                {t("viewAll")}
              </Text>
              <ArrowRight size={14} color={colors.primary} />
            </Pressable>
          </View>
          <RecentActivityList limit={3} />
        </View>
      )}

      <View
        style={[
          styles.footerBadge,
          { backgroundColor: colors.surfaceMuted, borderColor: colors.border },
        ]}
      >
        <ShieldCheck size={16} color={colors.primary} strokeWidth={1.8} />
        <Text style={[styles.footerText, { color: colors.mutedForeground }]}>
          {t("privacy")}
        </Text>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  hero: {
    borderRadius: radius.xl,
    borderWidth: 1,
    padding: spacing.xl,
  },
  eyebrow: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.4,
    textTransform: "uppercase",
  },
  hello: {
    fontSize: 15,
    marginTop: spacing.md,
  },
  headline: {
    fontSize: 28,
    fontWeight: "700",
    lineHeight: 34,
    marginTop: spacing.xs,
  },
  subtitle: {
    fontSize: 14,
    marginTop: spacing.sm,
  },
  statsStrip: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.md,
    gap: spacing.sm,
  },
  statItem: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    minWidth: 0,
  },
  statTextGroup: {
    flex: 1,
    minWidth: 0,
  },
  statIcon: {
    width: 32,
    height: 32,
    borderRadius: radius.sm,
    alignItems: "center",
    justifyContent: "center",
  },
  statValue: {
    fontSize: 14,
    fontWeight: "700",
  },
  statLabel: {
    fontSize: 11,
  },
  section: {
    gap: spacing.md,
  },
  sectionHeading: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "600",
  },
  sectionCount: {
    fontSize: 12,
    fontWeight: "500",
  },
  cardList: {
    gap: spacing.md,
  },
  viewAll: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  viewAllText: {
    fontSize: 13,
    fontWeight: "600",
  },
  footerBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
  },
  footerText: {
    fontSize: 12,
    flex: 1,
  },
});
