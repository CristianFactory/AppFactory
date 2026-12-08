import { Stack, useFocusEffect, useRouter } from "expo-router";
import {
  ArrowRight,
  FolderKanban,
  Package,
  Plus,
} from "lucide-react-native";
import { useCallback, useState } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { HomeCalcContainer, useHomeCalcTheme } from "@/components/home-calc/CalcShared";
import { radius, spacing } from "@/constants/theme";
import { useApp } from "@/features/app-state";
import { homeCalcLocales } from "@/features/home-calc/i18n";
import {
  calculateProjectCosts,
  createProject,
  type RenovationProject,
} from "@/features/home-calc/projects-domain";
import { loadProjects, saveProjects } from "@/features/home-calc/projects-storage";

export default function ProjectsScreen() {
  const router = useRouter();
  const { state } = useApp();
  const palette = useHomeCalcTheme();
  const loc = homeCalcLocales[state.language];
  const pLoc = loc.projects;

  const [projects, setProjects] = useState<RenovationProject[]>([]);
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("");
  const [notes, setNotes] = useState("");
  const [nameError, setNameError] = useState(false);

  useFocusEffect(
    useCallback(() => {
      void loadProjects().then(setProjects);
    }, []),
  );

  const handleCreate = async () => {
    if (!name.trim()) {
      setNameError(true);
      return;
    }
    const { projects: next, created } = createProject(projects, name, notes);
    setProjects(next);
    await saveProjects(next);
    setName("");
    setNotes("");
    setNameError(false);
    setCreating(false);
    router.push({ pathname: "/home-calc/project/[id]", params: { id: created.id } });
  };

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
          styles.headerCard,
          { backgroundColor: palette.surface, borderColor: palette.border },
        ]}
      >
        <View style={styles.headerText}>
          <Text style={[styles.title, { color: palette.foreground }]}>{pLoc.title}</Text>
          <Text style={[styles.subtitle, { color: palette.muted }]}>{pLoc.subtitle}</Text>
        </View>
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            setCreating((v) => !v);
            setNameError(false);
          }}
          style={({ pressed }) => [
            styles.newBtn,
            { backgroundColor: pressed ? palette.forestDeep : palette.forest },
          ]}
        >
          <Plus size={18} color={palette.forestForeground} strokeWidth={2.2} />
          <Text style={[styles.newBtnText, { color: palette.forestForeground }]}>
            {pLoc.newProject}
          </Text>
        </Pressable>
      </View>

      {creating && (
        <View
          style={[
            styles.createCard,
            { backgroundColor: palette.surface, borderColor: palette.forest },
          ]}
        >
          <Text style={[styles.formTitle, { color: palette.foreground }]}>
            {pLoc.newProject}
          </Text>
          <TextInput
            value={name}
            onChangeText={(t) => {
              setName(t);
              if (nameError && t.trim()) setNameError(false);
            }}
            placeholder={pLoc.projectNamePlaceholder}
            placeholderTextColor={palette.muted}
            style={[
              styles.input,
              {
                backgroundColor: nameError ? palette.errorBg : palette.surfaceSoft,
                borderColor: nameError ? palette.errorBorder : palette.border,
                color: palette.foreground,
              },
            ]}
          />
          {nameError && (
            <Text style={[styles.errorText, { color: palette.errorText }]}>
              {loc.errors.required}
            </Text>
          )}
          <TextInput
            value={notes}
            onChangeText={setNotes}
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
          <View style={styles.formActions}>
            <Pressable
              accessibilityRole="button"
              onPress={() => void handleCreate()}
              style={[styles.primaryBtn, { backgroundColor: palette.forest }]}
            >
              <Text style={[styles.primaryBtnText, { color: palette.forestForeground }]}>
                {pLoc.create}
              </Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                setCreating(false);
                setNameError(false);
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
      )}

      {projects.length === 0 ? (
        <View
          style={[
            styles.emptyCard,
            { backgroundColor: palette.surface, borderColor: palette.border },
          ]}
        >
          <View style={[styles.emptyIcon, { backgroundColor: palette.surfaceAccent }]}>
            <FolderKanban size={24} color={palette.forest} strokeWidth={1.8} />
          </View>
          <Text style={[styles.emptyTitle, { color: palette.foreground }]}>
            {pLoc.emptyProjects}
          </Text>
          <Text style={[styles.emptyBody, { color: palette.muted }]}>
            {pLoc.emptyProjectsBody}
          </Text>
        </View>
      ) : (
        <View style={styles.list}>
          {projects.map((project) => {
            const costs = calculateProjectCosts(project.materials);
            return (
              <Pressable
                key={project.id}
                accessibilityRole="button"
                onPress={() =>
                  router.push({
                    pathname: "/home-calc/project/[id]",
                    params: { id: project.id },
                  })
                }
                style={({ pressed }) => [
                  styles.projectCard,
                  {
                    backgroundColor: pressed ? palette.surfaceSoft : palette.surface,
                    borderColor: palette.border,
                  },
                ]}
              >
                <View style={styles.projectTop}>
                  <View style={[styles.iconBox, { backgroundColor: palette.surfaceAccent }]}>
                    <FolderKanban size={20} color={palette.forest} strokeWidth={1.8} />
                  </View>
                  <View style={styles.projectInfo}>
                    <Text style={[styles.projectName, { color: palette.foreground }]}>
                      {project.name}
                    </Text>
                    {Boolean(project.notes) && (
                      <Text
                        numberOfLines={2}
                        style={[styles.projectNotes, { color: palette.muted }]}
                      >
                        {project.notes}
                      </Text>
                    )}
                  </View>
                  <ArrowRight size={18} color={palette.sage} />
                </View>

                <View style={styles.projectMeta}>
                  <View
                    style={[
                      styles.metaPill,
                      { backgroundColor: palette.surfaceSoft, borderColor: palette.border },
                    ]}
                  >
                    <Text style={[styles.metaText, { color: palette.foreground }]}>
                      {project.calculations.length} {pLoc.calculationsCount}
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.metaPill,
                      { backgroundColor: palette.surfaceSoft, borderColor: palette.border },
                    ]}
                  >
                    <Text style={[styles.metaText, { color: palette.foreground }]}>
                      {project.materials.length} {pLoc.materialsCount}
                    </Text>
                  </View>
                  <Pressable
                    accessibilityRole="button"
                    onPress={() =>
                      router.push({
                        pathname: "/home-calc/materials/[id]",
                        params: { id: project.id },
                      })
                    }
                    style={[
                      styles.materialsPill,
                      { backgroundColor: palette.surfaceAccent },
                    ]}
                  >
                    <Package size={13} color={palette.forest} strokeWidth={2} />
                    <Text style={[styles.materialsPillText, { color: palette.forest }]}>
                      {costs.totalCost > 0
                        ? `${costs.totalCost.toFixed(2)}`
                        : pLoc.openMaterials}
                    </Text>
                  </Pressable>
                </View>
              </Pressable>
            );
          })}
        </View>
      )}
    </HomeCalcContainer>
  );
}

const styles = StyleSheet.create({
  headerCard: {
    borderRadius: radius.xl,
    borderWidth: 1,
    padding: spacing.lg,
    gap: spacing.md,
  },
  headerText: {
    gap: 4,
  },
  title: {
    fontSize: 22,
    fontWeight: "800",
  },
  subtitle: {
    fontSize: 13,
  },
  newBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
  },
  newBtnText: {
    fontSize: 14,
    fontWeight: "700",
  },
  createCard: {
    borderRadius: radius.xl,
    borderWidth: 1.5,
    padding: spacing.lg,
    gap: spacing.md,
  },
  formTitle: {
    fontSize: 16,
    fontWeight: "700",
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
  errorText: {
    fontSize: 12,
    fontWeight: "500",
  },
  formActions: {
    flexDirection: "row",
    gap: spacing.md,
  },
  primaryBtn: {
    flex: 2,
    alignItems: "center",
    paddingVertical: spacing.md,
    borderRadius: radius.md,
  },
  primaryBtnText: {
    fontSize: 14,
    fontWeight: "700",
  },
  cancelBtn: {
    flex: 1,
    alignItems: "center",
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
  },
  cancelBtnText: {
    fontSize: 14,
    fontWeight: "600",
  },
  emptyCard: {
    borderRadius: radius.xl,
    borderWidth: 1,
    padding: spacing.xxl,
    alignItems: "center",
    gap: spacing.sm,
  },
  emptyIcon: {
    width: 52,
    height: 52,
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
    lineHeight: 19,
    textAlign: "center",
    maxWidth: 280,
  },
  list: {
    gap: spacing.md,
  },
  projectCard: {
    borderRadius: radius.xl,
    borderWidth: 1,
    padding: spacing.lg,
    gap: spacing.md,
  },
  projectTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  iconBox: {
    width: 42,
    height: 42,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  projectInfo: {
    flex: 1,
    gap: 2,
  },
  projectName: {
    fontSize: 16,
    fontWeight: "700",
  },
  projectNotes: {
    fontSize: 12,
    lineHeight: 17,
  },
  projectMeta: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  metaPill: {
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 5,
    borderRadius: radius.full,
    borderWidth: 1,
  },
  metaText: {
    fontSize: 11,
    fontWeight: "600",
  },
  materialsPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: spacing.sm + 4,
    paddingVertical: 5,
    borderRadius: radius.full,
  },
  materialsPillText: {
    fontSize: 11,
    fontWeight: "700",
  },
});
