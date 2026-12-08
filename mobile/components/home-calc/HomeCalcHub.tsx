import { useFocusEffect, useRouter } from "expo-router";
import { ArrowUpRight, Calculator, FolderKanban, History, Package, Trash2 } from "lucide-react-native";
import { useCallback, useState } from "react";
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { radius, spacing } from "@/constants/theme";
import { useApp } from "@/features/app-state";
import type { CalculatorId } from "@/features/home-calc/calculators";
import {
  clearSavedCalculations,
  loadSavedCalculations,
  type SavedCalculation,
} from "@/features/home-calc/history-storage";
import type { RenovationProject } from "@/features/home-calc/projects-domain";
import { loadProjects } from "@/features/home-calc/projects-storage";
import { homeCalcLocales } from "@/features/home-calc/i18n";
import { CalculatorIcon, useHomeCalcTheme } from "./CalcShared";
import { CalculatorIllustration } from "./CalculatorIllustration";
import { HomeCalcLogo } from "./HomeCalcLogo";

const calculatorIds: CalculatorId[] = [
  "paint",
  "flooring",
  "concrete",
  "wood",
  "fence",
  "renovation",
];

export function HomeCalcHub() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { state } = useApp();
  const palette = useHomeCalcTheme();
  const loc = homeCalcLocales[state.language];
  const [saved, setSaved] = useState<SavedCalculation[]>([]);
  const [projects, setProjects] = useState<RenovationProject[]>([]);
  const isSingleColumn = width < 340;

  const refreshSaved = useCallback(() => {
    void loadSavedCalculations().then(setSaved);
    void loadProjects().then(setProjects);
  }, []);

  useFocusEffect(
    useCallback(() => {
      refreshSaved();
    }, [refreshSaved]),
  );

  const handleClear = async () => {
    await clearSavedCalculations();
    setSaved([]);
  };

  return (
    <View style={styles.container}>
      {/* Independent HOME CALC Brand Hero */}
      <View
        style={[
          styles.heroCard,
          { backgroundColor: palette.forest },
        ]}
      >
        <View style={styles.heroTop}>
          <HomeCalcLogo
            size={48}
            primaryColor={palette.forestDeep}
            accentColor={palette.surfaceAccent}
            warmColor={palette.forestForeground}
          />
          <View style={[styles.unitBadge, { backgroundColor: palette.forestDeep }]}>
            <Text style={[styles.unitBadgeText, { color: palette.forestForeground }]}>
              {loc.metric} · {loc.imperial}
            </Text>
          </View>
        </View>
        <Text style={[styles.heroTitle, { color: palette.forestForeground }]}>
          {loc.appName}
        </Text>
        <Text style={[styles.heroSubtitle, { color: palette.forestForeground }]}>
          {loc.appSubtitle}
        </Text>
      </View>

      {/* Quick Access: Projects & Materials */}
      <View style={styles.quickAccessRow}>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push("/home-calc/projects")}
          style={({ pressed }) => [
            styles.quickCard,
            {
              backgroundColor: pressed ? palette.surfaceSoft : palette.surface,
              borderColor: palette.border,
            },
          ]}
        >
          <View style={[styles.quickIcon, { backgroundColor: palette.surfaceAccent }]}>
            <FolderKanban size={18} color={palette.forest} strokeWidth={2} />
          </View>
          <View style={styles.quickText}>
            <Text numberOfLines={1} style={[styles.quickTitle, { color: palette.foreground }]}>
              {loc.projects.title}
            </Text>
            <Text numberOfLines={1} style={[styles.quickSub, { color: palette.muted }]}>
              {projects.length} {loc.projects.title.toLowerCase()}
            </Text>
          </View>
          <ArrowUpRight size={15} color={palette.forest} />
        </Pressable>

        <Pressable
          accessibilityRole="button"
          onPress={() => {
            if (projects.length === 1 && projects[0]) {
              router.push({
                pathname: "/home-calc/materials/[id]",
                params: { id: projects[0].id },
              });
            } else {
              router.push("/home-calc/projects");
            }
          }}
          style={({ pressed }) => [
            styles.quickCard,
            {
              backgroundColor: pressed ? palette.surfaceSoft : palette.surface,
              borderColor: palette.border,
            },
          ]}
        >
          <View style={[styles.quickIcon, { backgroundColor: palette.surfaceAccent }]}>
            <Package size={18} color={palette.forest} strokeWidth={2} />
          </View>
          <View style={styles.quickText}>
            <Text numberOfLines={1} style={[styles.quickTitle, { color: palette.foreground }]}>
              {loc.projects.materialsTitle}
            </Text>
            <Text numberOfLines={1} style={[styles.quickSub, { color: palette.muted }]}>
              {loc.projects.openMaterials}
            </Text>
          </View>
          <ArrowUpRight size={15} color={palette.forest} />
        </Pressable>
      </View>

      {/* 6 Illustrated Calculator Cards */}
      <View style={styles.grid}>
        {calculatorIds.map((id) => {
          const item = loc.calculators[id];
          return (
            <Pressable
              key={id}
              accessibilityRole="button"
              onPress={() =>
                router.push({ pathname: "/home-calc/[calculator]", params: { calculator: id } })
              }
              style={({ pressed }) => [
                styles.card,
                {
                  width: isSingleColumn ? "100%" : "48%",
                  backgroundColor: pressed ? palette.surfaceSoft : palette.surface,
                  borderColor: palette.border,
                },
              ]}
            >
              <View style={styles.cardTop}>
                <CalculatorIllustration
                  id={id}
                  primary={palette.forest}
                  soft={palette.surfaceSoft}
                  accent={palette.surfaceAccent}
                />
                <View style={[styles.arrowCircle, { backgroundColor: palette.surfaceSoft }]}>
                  <ArrowUpRight size={15} color={palette.forest} strokeWidth={2} />
                </View>
              </View>

              <View style={styles.cardBody}>
                <View style={styles.cardTitleRow}>
                  <CalculatorIcon id={id} color={palette.forest} size={15} />
                  <Text numberOfLines={1} style={[styles.cardTitle, { color: palette.foreground }]}>
                    {item.title}
                  </Text>
                </View>
                <Text
                  numberOfLines={2}
                  style={[styles.cardDesc, { color: palette.muted }]}
                >
                  {item.description}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </View>

      {/* Recent Calculations */}
      <View style={styles.historySection}>
        <View style={styles.historyHeader}>
          <View style={styles.historyTitleWrap}>
            <History size={16} color={palette.forest} strokeWidth={2} />
            <Text style={[styles.historyTitle, { color: palette.foreground }]}>
              {loc.recentCalculations}
            </Text>
          </View>
          {saved.length > 0 && (
            <Pressable
              accessibilityRole="button"
              onPress={() => void handleClear()}
              style={styles.clearBtn}
            >
              <Trash2 size={14} color={palette.errorText} />
              <Text style={[styles.clearText, { color: palette.errorText }]}>
                {loc.clearSaved}
              </Text>
            </Pressable>
          )}
        </View>

        {saved.length === 0 ? (
          <View
            style={[
              styles.emptySaved,
              { backgroundColor: palette.surface, borderColor: palette.border },
            ]}
          >
            <View style={[styles.emptyIcon, { backgroundColor: palette.surfaceAccent }]}>
              <Calculator size={20} color={palette.forest} strokeWidth={1.8} />
            </View>
            <Text style={[styles.emptyText, { color: palette.muted }]}>
              {loc.noSavedCalculations}
            </Text>
          </View>
        ) : (
          <View
            style={[
              styles.savedList,
              { backgroundColor: palette.surface, borderColor: palette.border },
            ]}
          >
            {saved.slice(0, 6).map((entry, idx) => (
              <Pressable
                key={entry.id}
                onPress={() =>
                  router.push({
                    pathname: "/home-calc/[calculator]",
                    params: { calculator: entry.calculator },
                  })
                }
                style={({ pressed }) => [
                  styles.savedRow,
                  idx > 0 && {
                    borderTopWidth: StyleSheet.hairlineWidth,
                    borderTopColor: palette.border,
                  },
                  pressed && { backgroundColor: palette.surfaceSoft },
                ]}
              >
                <View style={[styles.smallIcon, { backgroundColor: palette.surfaceAccent }]}>
                  <CalculatorIcon id={entry.calculator} color={palette.forest} size={16} />
                </View>
                <View style={styles.savedContent}>
                  <Text style={[styles.savedCalc, { color: palette.muted }]}>
                    {loc.calculators[entry.calculator].title}
                  </Text>
                  <Text style={[styles.savedSummary, { color: palette.foreground }]}>
                    {entry.summary}
                  </Text>
                </View>
                <ArrowUpRight size={15} color={palette.sage} />
              </Pressable>
            ))}
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.xl,
  },
  heroCard: {
    borderRadius: radius.xl,
    padding: spacing.xl,
    gap: spacing.sm,
  },
  heroTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.xs,
  },
  unitBadge: {
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radius.full,
  },
  unitBadgeText: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.4,
  },
  heroTitle: {
    fontSize: 26,
    fontWeight: "800",
    letterSpacing: 0.6,
  },
  heroSubtitle: {
    fontSize: 14,
    lineHeight: 20,
    opacity: 0.9,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.md,
  },
  card: {
    flexGrow: 1,
    borderRadius: radius.xl,
    borderWidth: 1,
    padding: spacing.md + 2,
    gap: spacing.md,
  },
  cardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  arrowCircle: {
    width: 28,
    height: 28,
    borderRadius: radius.full,
    alignItems: "center",
    justifyContent: "center",
  },
  cardBody: {
    gap: 4,
  },
  cardTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: "700",
    flex: 1,
  },
  cardDesc: {
    fontSize: 12,
    lineHeight: 17,
  },
  historySection: {
    gap: spacing.md,
  },
  historyHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  historyTitleWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  historyTitle: {
    fontSize: 16,
    fontWeight: "700",
  },
  clearBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  clearText: {
    fontSize: 12,
    fontWeight: "600",
  },
  emptySaved: {
    borderRadius: radius.xl,
    borderWidth: 1,
    padding: spacing.xl,
    alignItems: "center",
    gap: spacing.sm,
  },
  emptyIcon: {
    width: 44,
    height: 44,
    borderRadius: radius.full,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyText: {
    fontSize: 13,
    textAlign: "center",
  },
  savedList: {
    borderRadius: radius.xl,
    borderWidth: 1,
    overflow: "hidden",
  },
  savedRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: spacing.md + 2,
    gap: spacing.md,
  },
  smallIcon: {
    width: 36,
    height: 36,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  savedContent: {
    flex: 1,
    gap: 2,
  },
  savedCalc: {
    fontSize: 11,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.6,
  },
  savedSummary: {
    fontSize: 14,
    fontWeight: "700",
  },
  quickAccessRow: {
    flexDirection: "row",
    gap: spacing.md,
  },
  quickCard: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    borderRadius: radius.xl,
    borderWidth: 1,
    padding: spacing.md,
    gap: spacing.sm + 2,
    minWidth: 0,
  },
  quickIcon: {
    width: 36,
    height: 36,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  quickText: {
    flex: 1,
    minWidth: 0,
  },
  quickTitle: {
    fontSize: 13,
    fontWeight: "700",
  },
  quickSub: {
    fontSize: 11,
  },
});
