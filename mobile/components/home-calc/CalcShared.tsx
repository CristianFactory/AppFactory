import {
  AlertCircle,
  Box,
  Calculator,
  CheckCircle2,
  Fence,
  Grid3x3,
  Hammer,
  PaintBucket,
  RotateCcw,
  Trees,
} from "lucide-react-native";
import type { ReactNode } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { radius, spacing } from "@/constants/theme";
import { useApp } from "@/features/app-state";
import type { CalculatorId } from "@/features/home-calc/calculators";
import { homeCalcLocales } from "@/features/home-calc/i18n";
import { homeCalcPalettes, type HomeCalcPalette } from "@/features/home-calc/theme";
import type { UnitSystem } from "@/features/home-calc/units";

export function useHomeCalcTheme(): HomeCalcPalette {
  const { resolvedTheme } = useApp();
  return homeCalcPalettes[resolvedTheme];
}

export function HomeCalcContainer({ children }: { children: ReactNode }) {
  const palette = useHomeCalcTheme();

  return (
    <SafeAreaView
      edges={["bottom"]}
      style={[styles.safe, { backgroundColor: palette.background }]}
    >
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
        >
          <View style={styles.inner}>{children}</View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

export function CalculatorIcon({
  id,
  color,
  size = 20,
}: {
  id: CalculatorId;
  color: string;
  size?: number;
}) {
  switch (id) {
    case "paint":
      return <PaintBucket size={size} color={color} strokeWidth={1.8} />;
    case "flooring":
      return <Grid3x3 size={size} color={color} strokeWidth={1.8} />;
    case "concrete":
      return <Box size={size} color={color} strokeWidth={1.8} />;
    case "wood":
      return <Trees size={size} color={color} strokeWidth={1.8} />;
    case "fence":
      return <Fence size={size} color={color} strokeWidth={1.8} />;
    case "renovation":
      return <Hammer size={size} color={color} strokeWidth={1.8} />;
  }
}

export function UnitSystemToggle({
  value,
  onChange,
}: {
  value: UnitSystem;
  onChange: (next: UnitSystem) => void;
}) {
  const { state } = useApp();
  const palette = useHomeCalcTheme();
  const loc = homeCalcLocales[state.language];

  return (
    <View
      style={[
        styles.toggleWrap,
        { backgroundColor: palette.surfaceSoft, borderColor: palette.border },
      ]}
    >
      {(["metric", "imperial"] as const).map((sys) => {
        const active = value === sys;
        return (
          <Pressable
            key={sys}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            onPress={() => onChange(sys)}
            style={[
              styles.toggleItem,
              active && {
                backgroundColor: palette.forest,
              },
            ]}
          >
            <Text
              style={[
                styles.toggleText,
                { color: active ? palette.forestForeground : palette.muted },
              ]}
            >
              {loc[sys]}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function NumericField({
  label,
  unit,
  value,
  onChangeText,
  placeholder = "0",
  error,
}: {
  label: string;
  unit?: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  error?: string | null;
}) {
  const palette = useHomeCalcTheme();

  return (
    <View style={styles.fieldGroup}>
      <Text style={[styles.fieldLabel, { color: palette.foreground }]}>{label}</Text>
      <View
        style={[
          styles.inputRow,
          {
            backgroundColor: error ? palette.errorBg : palette.surface,
            borderColor: error ? palette.errorBorder : palette.border,
          },
        ]}
      >
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={palette.muted}
          keyboardType="decimal-pad"
          style={[styles.input, { color: palette.foreground }]}
        />
        {unit ? (
          <View
            style={[
              styles.unitBadge,
              { backgroundColor: palette.surfaceSoft, borderColor: palette.border },
            ]}
          >
            <Text style={[styles.unitBadgeText, { color: palette.forest }]}>
              {unit}
            </Text>
          </View>
        ) : null}
      </View>
      {error ? (
        <View style={styles.errorRow}>
          <AlertCircle size={13} color={palette.errorText} strokeWidth={2} />
          <Text style={[styles.errorText, { color: palette.errorText }]}>{error}</Text>
        </View>
      ) : null}
    </View>
  );
}

export function CalcActions({
  onCalculate,
  onReset,
}: {
  onCalculate: () => void;
  onReset: () => void;
}) {
  const { state } = useApp();
  const palette = useHomeCalcTheme();
  const loc = homeCalcLocales[state.language];

  return (
    <View style={styles.actionsRow}>
      <Pressable
        accessibilityRole="button"
        onPress={onCalculate}
        style={({ pressed }) => [
          styles.primaryBtn,
          {
            backgroundColor: pressed ? palette.forestDeep : palette.forest,
          },
        ]}
      >
        <Calculator size={18} color={palette.forestForeground} strokeWidth={2} />
        <Text style={[styles.primaryBtnText, { color: palette.forestForeground }]}>
          {loc.calculate}
        </Text>
      </Pressable>

      <Pressable
        accessibilityRole="button"
        onPress={onReset}
        style={({ pressed }) => [
          styles.secondaryBtn,
          {
            backgroundColor: pressed ? palette.surfaceSoft : palette.surface,
            borderColor: palette.border,
          },
        ]}
      >
        <RotateCcw size={16} color={palette.foreground} strokeWidth={1.8} />
        <Text style={[styles.secondaryBtnText, { color: palette.foreground }]}>
          {loc.reset}
        </Text>
      </Pressable>
    </View>
  );
}

export interface ResultRow {
  label: string;
  value: string;
}

export function ResultCard({
  highlightLabel,
  highlightValue,
  rows,
  formula,
}: {
  highlightLabel: string;
  highlightValue: string;
  rows: ResultRow[];
  formula: string;
}) {
  const { state } = useApp();
  const palette = useHomeCalcTheme();
  const loc = homeCalcLocales[state.language];

  return (
    <View
      style={[
        styles.resultCard,
        { backgroundColor: palette.surface, borderColor: palette.forest },
      ]}
    >
      <View style={[styles.highlightBanner, { backgroundColor: palette.forest }]}>
        <View style={styles.highlightHeader}>
          <CheckCircle2 size={15} color={palette.forestForeground} strokeWidth={2.2} />
          <Text style={[styles.resultEyebrow, { color: palette.forestForeground }]}>
            {loc.result}
          </Text>
        </View>
        <Text style={[styles.highlightLabel, { color: palette.forestForeground }]}>
          {highlightLabel}
        </Text>
        <Text style={[styles.highlightValue, { color: palette.forestForeground }]}>
          {highlightValue}
        </Text>
      </View>

      <View style={styles.rowsWrap}>
        {rows.map((r, idx) => (
          <View
            key={idx}
            style={[
              styles.resultRow,
              idx > 0 && {
                borderTopWidth: StyleSheet.hairlineWidth,
                borderTopColor: palette.border,
              },
            ]}
          >
            <Text style={[styles.rowLabel, { color: palette.muted }]}>{r.label}</Text>
            <Text style={[styles.rowValue, { color: palette.foreground }]}>{r.value}</Text>
          </View>
        ))}
      </View>

      <View
        style={[
          styles.formulaBox,
          { backgroundColor: palette.surfaceSoft, borderColor: palette.border },
        ]}
      >
        <Text style={[styles.formulaTitle, { color: palette.sage }]}>
          {loc.formulaUsed}
        </Text>
        <Text style={[styles.formulaText, { color: palette.foreground }]}>
          {formula}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xxxl + 28,
  },
  inner: {
    gap: spacing.xl,
  },
  toggleWrap: {
    flexDirection: "row",
    borderRadius: radius.full,
    borderWidth: 1,
    padding: 4,
    gap: 4,
  },
  toggleItem: {
    flex: 1,
    alignItems: "center",
    paddingVertical: spacing.sm + 2,
    borderRadius: radius.full,
  },
  toggleText: {
    fontSize: 13,
    fontWeight: "700",
    letterSpacing: 0.2,
  },
  fieldGroup: {
    gap: 6,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: "600",
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: radius.md,
    borderWidth: 1,
    paddingLeft: spacing.md,
    paddingRight: spacing.xs + 2,
  },
  input: {
    flex: 1,
    paddingVertical: spacing.md,
    fontSize: 16,
    fontWeight: "500",
  },
  unitBadge: {
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 5,
    borderRadius: radius.sm,
    borderWidth: 1,
  },
  unitBadgeText: {
    fontSize: 12,
    fontWeight: "700",
  },
  errorRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginTop: 2,
  },
  errorText: {
    fontSize: 12,
    fontWeight: "500",
    flex: 1,
  },
  actionsRow: {
    flexDirection: "row",
    gap: spacing.md,
    marginTop: spacing.xs,
  },
  primaryBtn: {
    flex: 2,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    paddingVertical: spacing.md + 3,
    borderRadius: radius.md,
  },
  primaryBtnText: {
    fontSize: 15,
    fontWeight: "700",
  },
  secondaryBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: spacing.md + 3,
    borderRadius: radius.md,
    borderWidth: 1,
  },
  secondaryBtnText: {
    fontSize: 14,
    fontWeight: "600",
  },
  resultCard: {
    borderRadius: radius.xl,
    borderWidth: 1.5,
    overflow: "hidden",
  },
  highlightBanner: {
    padding: spacing.lg + 2,
    gap: 4,
  },
  highlightHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 4,
  },
  resultEyebrow: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.3,
    textTransform: "uppercase",
    opacity: 0.9,
  },
  highlightLabel: {
    fontSize: 12,
    fontWeight: "500",
    opacity: 0.9,
  },
  highlightValue: {
    fontSize: 28,
    fontWeight: "800",
    letterSpacing: -0.3,
    marginTop: 2,
  },
  rowsWrap: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xs,
  },
  resultRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: spacing.md,
  },
  rowLabel: {
    fontSize: 13,
    flex: 1,
    paddingRight: spacing.sm,
  },
  rowValue: {
    fontSize: 14,
    fontWeight: "700",
  },
  formulaBox: {
    margin: spacing.lg,
    marginTop: spacing.xs,
    borderRadius: radius.md,
    borderWidth: 1,
    padding: spacing.md,
    gap: 4,
  },
  formulaTitle: {
    fontSize: 10,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  formulaText: {
    fontSize: 12,
    lineHeight: 18,
  },
});
