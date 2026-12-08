import { Check, FolderPlus, Plus } from "lucide-react-native";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { radius, spacing } from "@/constants/theme";
import { useApp } from "@/features/app-state";
import type { CalculatorId } from "@/features/home-calc/calculators";
import { homeCalcLocales } from "@/features/home-calc/i18n";
import {
  addCalculationToProject,
  createProject,
  type GeneratedMaterialSpec,
  type RenovationProject,
} from "@/features/home-calc/projects-domain";
import { loadProjects, saveProjects } from "@/features/home-calc/projects-storage";
import type { UnitSystem } from "@/features/home-calc/units";
import { useHomeCalcTheme } from "./CalcShared";

interface SaveToProjectBarProps {
  calculator: CalculatorId;
  system: UnitSystem;
  summary: string;
  formula: string;
  materials: GeneratedMaterialSpec[];
}

export function SaveToProjectBar({
  calculator,
  system,
  summary,
  formula,
  materials,
}: SaveToProjectBarProps) {
  const { state } = useApp();
  const palette = useHomeCalcTheme();
  const loc = homeCalcLocales[state.language];
  const pLoc = loc.projects;

  const [open, setOpen] = useState(false);
  const [projects, setProjects] = useState<RenovationProject[]>([]);
  const [newName, setNewName] = useState("");
  const [savedProjectName, setSavedProjectName] = useState<string | null>(null);

  useEffect(() => {
    setSavedProjectName(null);
    setOpen(false);
  }, [calculator, summary, formula]);

  const handleToggleOpen = async () => {
    if (!open) {
      const loaded = await loadProjects();
      setProjects(loaded);
    }
    setOpen((v) => !v);
  };

  const handleSaveToExisting = async (project: RenovationProject) => {
    const next = addCalculationToProject(projects, project.id, {
      calculator,
      system,
      summary,
      formula,
      materials,
    });
    await saveProjects(next);
    setProjects(next);
    setSavedProjectName(project.name);
    setOpen(false);
  };

  const handleCreateAndSave = async () => {
    if (!newName.trim()) return;
    const { projects: withNew, created } = createProject(projects, newName);
    const next = addCalculationToProject(withNew, created.id, {
      calculator,
      system,
      summary,
      formula,
      materials,
    });
    await saveProjects(next);
    setProjects(next);
    setSavedProjectName(created.name);
    setNewName("");
    setOpen(false);
  };

  return (
    <View style={styles.wrap}>
      <Pressable
        accessibilityRole="button"
        onPress={() => void handleToggleOpen()}
        style={({ pressed }) => [
          styles.triggerBtn,
          {
            backgroundColor: savedProjectName
              ? palette.surfaceAccent
              : pressed
                ? palette.surfaceSoft
                : palette.surface,
            borderColor: palette.forest,
          },
        ]}
      >
        {savedProjectName ? (
          <Check size={17} color={palette.forest} strokeWidth={2.2} />
        ) : (
          <FolderPlus size={17} color={palette.forest} strokeWidth={2} />
        )}
        <Text style={[styles.triggerText, { color: palette.forest }]}>
          {savedProjectName
            ? `${pLoc.savedInProject}: ${savedProjectName}`
            : pLoc.saveToProject}
        </Text>
      </Pressable>

      {open && (
        <View
          style={[
            styles.pickerCard,
            { backgroundColor: palette.surface, borderColor: palette.border },
          ]}
        >
          {projects.length > 0 && (
            <View style={styles.projectList}>
              <Text style={[styles.sectionLabel, { color: palette.muted }]}>
                {pLoc.chooseProject}
              </Text>
              {projects.map((p) => (
                <Pressable
                  key={p.id}
                  onPress={() => void handleSaveToExisting(p)}
                  style={({ pressed }) => [
                    styles.projectRow,
                    {
                      backgroundColor: pressed ? palette.surfaceAccent : palette.surfaceSoft,
                      borderColor: palette.border,
                    },
                  ]}
                >
                  <Text style={[styles.projectRowText, { color: palette.foreground }]}>
                    {p.name}
                  </Text>
                  <Text style={[styles.projectCount, { color: palette.muted }]}>
                    {p.calculations.length} {pLoc.calculationsCount}
                  </Text>
                </Pressable>
              ))}
            </View>
          )}

          <Text style={[styles.sectionLabel, { color: palette.muted }]}>
            {projects.length > 0 ? pLoc.orCreateNew : pLoc.newProject}
          </Text>
          <View style={styles.createRow}>
            <TextInput
              value={newName}
              onChangeText={setNewName}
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
            <Pressable
              accessibilityRole="button"
              onPress={() => void handleCreateAndSave()}
              style={[styles.createBtn, { backgroundColor: palette.forest }]}
            >
              <Plus size={18} color={palette.forestForeground} strokeWidth={2.2} />
            </Pressable>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: spacing.sm,
  },
  triggerBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    paddingVertical: spacing.md + 1,
    borderRadius: radius.md,
    borderWidth: 1.5,
  },
  triggerText: {
    fontSize: 14,
    fontWeight: "700",
  },
  pickerCard: {
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.md,
    gap: spacing.sm + 2,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  projectList: {
    gap: spacing.xs + 2,
  },
  projectRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 3,
    borderRadius: radius.md,
    borderWidth: 1,
  },
  projectRowText: {
    fontSize: 14,
    fontWeight: "600",
  },
  projectCount: {
    fontSize: 12,
  },
  createRow: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  input: {
    flex: 1,
    borderRadius: radius.md,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    fontSize: 14,
  },
  createBtn: {
    width: 44,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
  },
});
