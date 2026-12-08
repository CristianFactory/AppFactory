import { Stack, useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import {
  Calculator,
  Check,
  Edit3,
  Package,
  Trash2,
} from "lucide-react-native";
import { useCallback, useState } from "react";
import {
  Alert,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import {
  CalculatorIcon,
  HomeCalcContainer,
  useHomeCalcTheme,
} from "@/components/home-calc/CalcShared";
import { radius, spacing } from "@/constants/theme";
import { useApp } from "@/features/app-state";
import { homeCalcLocales } from "@/features/home-calc/i18n";
import {
  calculateProjectCosts,
  deleteProject,
  removeCalculationFromProject,
  updateProjectDetails,
  type RenovationProject,
} from "@/features/home-calc/projects-domain";
import { loadProjects, saveProjects } from "@/features/home-calc/projects-storage";

export default function ProjectDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { state } = useApp();
  const palette = useHomeCalcTheme();
  const loc = homeCalcLocales[state.language];
  const pLoc = loc.projects;

  const [projects, setProjects] = useState<RenovationProject[]>([]);
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState("");
  const [editNotes, setEditNotes] = useState("");

  useFocusEffect(
    useCallback(() => {
      void loadProjects().then((all) => {
        setProjects(all);
        const found = all.find((p) => p.id === id);
        if (found) {
          setEditName(found.name);
          setEditNotes(found.notes);
        }
      });
    }, [id]),
  );

  const project = projects.find((p) => p.id === id);

  if (!project) {
    return (
      <HomeCalcContainer>
        <Stack.Screen
          options={{
            title: pLoc.title,
            headerStyle: { backgroundColor: palette.surface },
            headerTintColor: palette.forest,
          }}
        />
        <View
          style={[
            styles.emptyCard,
            { backgroundColor: palette.surface, borderColor: palette.border },
          ]}
        >
          <Text style={[styles.emptyTitle, { color: palette.foreground }]}>
            {pLoc.emptyProjects}
          </Text>
          <Pressable
            onPress={() => router.replace("/home-calc/projects")}
            style={[styles.primaryBtn, { backgroundColor: palette.forest }]}
          >
            <Text style={[styles.primaryBtnText, { color: palette.forestForeground }]}>
              {pLoc.title}
            </Text>
          </Pressable>
        </View>
      </HomeCalcContainer>
    );
  }

  const costs = calculateProjectCosts(project.materials);

  const handleSaveEdit = async () => {
    if (!editName.trim()) return;
    const next = updateProjectDetails(projects, project.id, {
      name: editName,
      notes: editNotes,
    });
    setProjects(next);
    await saveProjects(next);
    setEditing(false);
  };

  const handleDeleteProject = () => {
    Alert.alert(pLoc.deleteProject, pLoc.confirmDeleteProject, [
      { text: pLoc.cancel, style: "cancel" },
      {
        text: pLoc.deleteProject,
        style: "destructive",
        onPress: async () => {
          const next = deleteProject(projects, project.id);
          await saveProjects(next);
          router.replace("/home-calc/projects");
        },
      },
    ]);
  };

  const handleRemoveCalculation = (calcId: string) => {
    Alert.alert(pLoc.deleteCalculation, pLoc.confirmDeleteCalculation, [
      { text: pLoc.cancel, style: "cancel" },
      {
        text: pLoc.deleteCalculation,
        style: "destructive",
        onPress: async () => {
          const next = removeCalculationFromProject(projects, project.id, calcId);
          setProjects(next);
          await saveProjects(next);
        },
      },
    ]);
  };

  return (
    <HomeCalcContainer>
      <Stack.Screen
        options={{
          title: project.name,
          headerStyle: { backgroundColor: palette.surface },
          headerTintColor: palette.forest,
        }}
      />

      {/* Project Summary Card */}
      <View
        style={[
          styles.projectCard,
          { backgroundColor: palette.surface, borderColor: palette.border },
        ]}
      >
        {editing ? (
          <View style={styles.editForm}>
            <TextInput
              value={editName}
              onChangeText={setEditName}
              placeholder={pLoc.projectNamePlaceholder}
              placeholderTextColor={palette.muted}
              style={[
                styles.input,
                {
                  backgroundColor: palette.surfaceSoft,
                  borderColor: palette.border,
                  color: palette.foreground,
                },
              ]}
            />
            <TextInput
              value={editNotes}
              onChangeText={setEditNotes}
              placeholder={pLoc.projectNotesPlaceholder}
              placeholderTextColor={palette.muted}
              multiline
              style={[
                styles.input,
                styles.notesInput,
                {
                  backgroundColor: palette.surfaceSoft,
                  borderColor: palette.border,
                  color: palette.foreground,
                },
              ]}
            />
            <View style={styles.editActions}>
              <Pressable
                onPress={() => void handleSaveEdit()}
                style={[styles.saveBtn, { backgroundColor: palette.forest }]}
              >
                <Check size={16} color={palette.forestForeground} />
                <Text style={[styles.saveBtnText, { color: palette.forestForeground }]}>
                  {pLoc.save}
                </Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  setEditing(false);
                  setEditName(project.name);
                  setEditNotes(project.notes);
                }}
                style={[
                  styles.cancelBtn,
                  { backgroundColor: palette.surfaceSoft, borderColor: palette.border },
                ]}
              >
                <Text style={[styles.cancelBtnText, { color: palette.foreground }]}>
                  {pLoc.cancel}
                </Text>
              </Pressable>
            </View>
          </View>
        ) : (
          <>
            <View style={styles.headerRow}>
              <View style={styles.titleBlock}>
                <Text style={[styles.projectTitle, { color: palette.foreground }]}>
                  {project.name}
                </Text>
                {Boolean(project.notes) && (
                  <Text style={[styles.projectNotes, { color: palette.muted }]}>
                    {project.notes}
                  </Text>
                )}
              </View>
              <View style={styles.iconActions}>
                <Pressable
                  accessibilityLabel={pLoc.editProject}
                  onPress={() => setEditing(true)}
                  style={[
                    styles.iconBtn,
                    { backgroundColor: palette.surfaceSoft, borderColor: palette.border },
                  ]}
                >
                  <Edit3 size={16} color={palette.forest} />
                </Pressable>
                <Pressable
                  accessibilityLabel={pLoc.deleteProject}
                  onPress={handleDeleteProject}
                  style={[
                    styles.iconBtn,
                    { backgroundColor: palette.errorBg, borderColor: palette.errorBorder },
                  ]}
                >
                  <Trash2 size={16} color={palette.errorText} />
                </Pressable>
              </View>
            </View>

            <View style={styles.costStrip}>
              <View style={[styles.costBox, { backgroundColor: palette.surfaceSoft }]}>
                <Text style={[styles.costLabel, { color: palette.muted }]}>
                  {pLoc.totalCost}
                </Text>
                <Text style={[styles.costValue, { color: palette.foreground }]}>
                  {costs.totalCost.toFixed(2)}
                </Text>
              </View>
              <View style={[styles.costBox, { backgroundColor: palette.surfaceAccent }]}>
                <Text style={[styles.costLabel, { color: palette.forest }]}>
                  {pLoc.purchasedCost}
                </Text>
                <Text style={[styles.costValue, { color: palette.forest }]}>
                  {costs.purchasedCost.toFixed(2)}
                </Text>
              </View>
              <View style={[styles.costBox, { backgroundColor: palette.surfaceSoft }]}>
                <Text style={[styles.costLabel, { color: palette.muted }]}>
                  {pLoc.pendingCost}
                </Text>
                <Text style={[styles.costValue, { color: palette.foreground }]}>
                  {costs.pendingCost.toFixed(2)}
                </Text>
              </View>
            </View>

            <Pressable
              accessibilityRole="button"
              onPress={() =>
                router.push({
                  pathname: "/home-calc/materials/[id]",
                  params: { id: project.id },
                })
              }
              style={({ pressed }) => [
                styles.materialsCta,
                { backgroundColor: pressed ? palette.forestDeep : palette.forest },
              ]}
            >
              <Package size={18} color={palette.forestForeground} strokeWidth={2} />
              <Text style={[styles.materialsCtaText, { color: palette.forestForeground }]}>
                {pLoc.materialsTitle} ({project.materials.length})
              </Text>
            </Pressable>
          </>
        )}
      </View>

      {/* Saved Calculations */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: palette.foreground }]}>
          {pLoc.savedCalculations} ({project.calculations.length})
        </Text>

        {project.calculations.length === 0 ? (
          <View
            style={[
              styles.emptyCard,
              { backgroundColor: palette.surface, borderColor: palette.border },
            ]}
          >
            <View style={[styles.emptyIcon, { backgroundColor: palette.surfaceAccent }]}>
              <Calculator size={22} color={palette.forest} />
            </View>
            <Text style={[styles.emptyTitle, { color: palette.foreground }]}>
              {pLoc.emptyCalculations}
            </Text>
            <Text style={[styles.emptyBody, { color: palette.muted }]}>
              {pLoc.emptyCalculationsBody}
            </Text>
          </View>
        ) : (
          <View style={styles.calcList}>
            {project.calculations.map((calc) => (
              <View
                key={calc.id}
                style={[
                  styles.calcCard,
                  { backgroundColor: palette.surface, borderColor: palette.border },
                ]}
              >
                <View style={styles.calcHeader}>
                  <View style={[styles.calcIcon, { backgroundColor: palette.surfaceAccent }]}>
                    <CalculatorIcon id={calc.calculator} color={palette.forest} size={17} />
                  </View>
                  <View style={styles.calcInfo}>
                    <Text style={[styles.calcTitle, { color: palette.muted }]}>
                      {loc.calculators[calc.calculator].title}
                    </Text>
                    <Text style={[styles.calcSummary, { color: palette.foreground }]}>
                      {calc.summary}
                    </Text>
                  </View>
                  <Pressable
                    accessibilityLabel={pLoc.deleteCalculation}
                    onPress={() => handleRemoveCalculation(calc.id)}
                    hitSlop={8}
                    style={styles.deleteCalcBtn}
                  >
                    <Trash2 size={16} color={palette.errorText} />
                  </Pressable>
                </View>
                <Text style={[styles.calcFormula, { color: palette.muted }]}>
                  {calc.formula}
                </Text>
              </View>
            ))}
          </View>
        )}
      </View>
    </HomeCalcContainer>
  );
}

const styles = StyleSheet.create({
  projectCard: {
    borderRadius: radius.xl,
    borderWidth: 1,
    padding: spacing.lg,
    gap: spacing.lg,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: spacing.md,
  },
  titleBlock: {
    flex: 1,
    gap: 4,
  },
  projectTitle: {
    fontSize: 22,
    fontWeight: "800",
  },
  projectNotes: {
    fontSize: 13,
    lineHeight: 19,
  },
  iconActions: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: radius.md,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  costStrip: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  costBox: {
    flex: 1,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: 2,
  },
  costLabel: {
    fontSize: 11,
    fontWeight: "600",
  },
  costValue: {
    fontSize: 16,
    fontWeight: "800",
  },
  materialsCta: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    paddingVertical: spacing.md + 2,
    borderRadius: radius.md,
  },
  materialsCtaText: {
    fontSize: 15,
    fontWeight: "700",
  },
  editForm: {
    gap: spacing.md,
  },
  input: {
    borderRadius: radius.md,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    fontSize: 15,
  },
  notesInput: {
    minHeight: 72,
    textAlignVertical: "top",
  },
  editActions: {
    flexDirection: "row",
    gap: spacing.md,
  },
  saveBtn: {
    flex: 2,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
  },
  saveBtnText: {
    fontSize: 14,
    fontWeight: "700",
  },
  cancelBtn: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
  },
  cancelBtnText: {
    fontSize: 14,
    fontWeight: "600",
  },
  section: {
    gap: spacing.md,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "700",
  },
  emptyCard: {
    borderRadius: radius.xl,
    borderWidth: 1,
    padding: spacing.xxl,
    alignItems: "center",
    gap: spacing.sm,
  },
  emptyIcon: {
    width: 48,
    height: 48,
    borderRadius: radius.full,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.xs,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: "700",
    textAlign: "center",
  },
  emptyBody: {
    fontSize: 13,
    textAlign: "center",
    lineHeight: 19,
  },
  primaryBtn: {
    marginTop: spacing.md,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
  },
  primaryBtnText: {
    fontSize: 14,
    fontWeight: "700",
  },
  calcList: {
    gap: spacing.md,
  },
  calcCard: {
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.md + 2,
    gap: spacing.sm,
  },
  calcHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  calcIcon: {
    width: 36,
    height: 36,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  calcInfo: {
    flex: 1,
    gap: 2,
  },
  calcTitle: {
    fontSize: 11,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.6,
  },
  calcSummary: {
    fontSize: 14,
    fontWeight: "700",
  },
  deleteCalcBtn: {
    padding: 6,
  },
  calcFormula: {
    fontSize: 12,
    lineHeight: 17,
  },
});
