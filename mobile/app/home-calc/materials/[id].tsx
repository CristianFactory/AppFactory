import { Stack, useFocusEffect, useLocalSearchParams } from "expo-router";
import {
  Check,
  Edit3,
  Package,
  Plus,
  RefreshCw,
  Trash2,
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
  addManualMaterial,
  calculateMaterialSubtotal,
  calculateProjectCosts,
  deleteMaterialItem,
  generateMaterialsFromCalculations,
  updateMaterialItem,
  type MaterialItem,
  type RenovationProject,
} from "@/features/home-calc/projects-domain";
import { loadProjects, saveProjects } from "@/features/home-calc/projects-storage";

export default function ProjectMaterialsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state } = useApp();
  const palette = useHomeCalcTheme();
  const loc = homeCalcLocales[state.language];
  const pLoc = loc.projects;

  const [projects, setProjects] = useState<RenovationProject[]>([]);
  const [addingManual, setAddingManual] = useState(false);
  const [mName, setMName] = useState("");
  const [mQty, setMQty] = useState("");
  const [mUnit, setMUnit] = useState("");
  const [mPrice, setMPrice] = useState("");

  const [editingId, setEditingId] = useState<string | null>(null);
  const [eName, setEName] = useState("");
  const [eQty, setEQty] = useState("");
  const [eUnit, setEUnit] = useState("");
  const [ePrice, setEPrice] = useState("");

  useFocusEffect(
    useCallback(() => {
      void loadProjects().then(setProjects);
    }, []),
  );

  const project = projects.find((p) => p.id === id);

  const persistUpdatedProject = async (updated: RenovationProject) => {
    const next = projects.map((p) => (p.id === updated.id ? updated : p));
    setProjects(next);
    await saveProjects(next);
  };

  if (!project) {
    return (
      <HomeCalcContainer>
        <Stack.Screen
          options={{
            title: pLoc.materialsTitle,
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
        </View>
      </HomeCalcContainer>
    );
  }

  const costs = calculateProjectCosts(project.materials);

  const handleGenerate = async () => {
    const updated = generateMaterialsFromCalculations(project, state.language);
    await persistUpdatedProject(updated);
  };

  const handleAddManual = async () => {
    const qty = Number(mQty.replace(",", "."));
    const price = mPrice.trim() ? Number(mPrice.replace(",", ".")) : 0;
    if (!mName.trim() || !Number.isFinite(qty) || qty <= 0) return;

    const updated = addManualMaterial(project, {
      name: mName,
      quantity: qty,
      unit: mUnit.trim() || loc.units.units,
      unitPrice: Number.isFinite(price) && price >= 0 ? price : 0,
    });
    await persistUpdatedProject(updated);
    setMName("");
    setMQty("");
    setMUnit("");
    setMPrice("");
    setAddingManual(false);
  };

  const startEdit = (item: MaterialItem) => {
    setEditingId(item.id);
    setEName(item.name);
    setEQty(String(item.quantity));
    setEUnit(item.unit);
    setEPrice(item.unitPrice > 0 ? String(item.unitPrice) : "");
  };

  const handleSaveEdit = async (itemId: string) => {
    const qty = Number(eQty.replace(",", "."));
    const price = ePrice.trim() ? Number(ePrice.replace(",", ".")) : 0;
    const updated = updateMaterialItem(project, itemId, {
      name: eName,
      quantity: Number.isFinite(qty) && qty >= 0 ? qty : undefined,
      unit: eUnit,
      unitPrice: Number.isFinite(price) && price >= 0 ? price : 0,
    });
    await persistUpdatedProject(updated);
    setEditingId(null);
  };

  const handleTogglePurchased = async (item: MaterialItem) => {
    const updated = updateMaterialItem(project, item.id, {
      purchased: !item.purchased,
    });
    await persistUpdatedProject(updated);
  };

  const handleDeleteMaterial = async (itemId: string) => {
    const updated = deleteMaterialItem(project, itemId);
    await persistUpdatedProject(updated);
  };

  return (
    <HomeCalcContainer>
      <Stack.Screen
        options={{
          title: `${project.name} · ${pLoc.materialsTitle}`,
          headerStyle: { backgroundColor: palette.surface },
          headerTintColor: palette.forest,
        }}
      />

      {/* Cost Summary Banner */}
      <View style={[styles.summaryCard, { backgroundColor: palette.forest }]}>
        <Text style={[styles.summaryTitle, { color: palette.forestForeground }]}>
          {pLoc.totalCost}
        </Text>
        <Text style={[styles.summaryTotal, { color: palette.forestForeground }]}>
          {costs.totalCost.toFixed(2)}
        </Text>
        <View style={styles.summaryRow}>
          <View style={[styles.summaryPill, { backgroundColor: palette.forestDeep }]}>
            <Text style={[styles.pillLabel, { color: palette.forestForeground }]}>
              {pLoc.purchasedCost}
            </Text>
            <Text style={[styles.pillValue, { color: palette.forestForeground }]}>
              {costs.purchasedCost.toFixed(2)}
            </Text>
          </View>
          <View style={[styles.summaryPill, { backgroundColor: palette.forestDeep }]}>
            <Text style={[styles.pillLabel, { color: palette.forestForeground }]}>
              {pLoc.pendingCost}
            </Text>
            <Text style={[styles.pillValue, { color: palette.forestForeground }]}>
              {costs.pendingCost.toFixed(2)}
            </Text>
          </View>
        </View>
      </View>

      {/* Actions */}
      <View style={styles.actionsWrap}>
        <Pressable
          accessibilityRole="button"
          onPress={() => void handleGenerate()}
          disabled={project.calculations.length === 0}
          style={({ pressed }) => [
            styles.generateBtn,
            {
              backgroundColor: pressed ? palette.surfaceAccent : palette.surface,
              borderColor: palette.forest,
              opacity: project.calculations.length === 0 ? 0.5 : 1,
            },
          ]}
        >
          <RefreshCw size={16} color={palette.forest} strokeWidth={2} />
          <Text style={[styles.generateBtnText, { color: palette.forest }]}>
            {project.materials.some((m) => m.sourceKey !== null)
              ? pLoc.regenerateMaterials
              : pLoc.generateMaterials}
          </Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          onPress={() => setAddingManual((v) => !v)}
          style={({ pressed }) => [
            styles.addBtn,
            { backgroundColor: pressed ? palette.forestDeep : palette.forest },
          ]}
        >
          <Plus size={17} color={palette.forestForeground} strokeWidth={2.2} />
          <Text style={[styles.addBtnText, { color: palette.forestForeground }]}>
            {pLoc.addManualMaterial}
          </Text>
        </Pressable>
      </View>

      {/* Manual Material Form */}
      {addingManual && (
        <View
          style={[
            styles.formCard,
            { backgroundColor: palette.surface, borderColor: palette.forest },
          ]}
        >
          <Text style={[styles.formTitle, { color: palette.foreground }]}>
            {pLoc.addManualMaterial}
          </Text>
          <TextInput
            value={mName}
            onChangeText={setMName}
            placeholder={pLoc.materialNamePlaceholder}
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
          <View style={styles.rowTwo}>
            <TextInput
              value={mQty}
              onChangeText={setMQty}
              placeholder={pLoc.quantity}
              placeholderTextColor={palette.muted}
              keyboardType="decimal-pad"
              style={[
                styles.input,
                styles.col,
                {
                  backgroundColor: palette.surfaceSoft,
                  borderColor: palette.border,
                  color: palette.foreground,
                },
              ]}
            />
            <TextInput
              value={mUnit}
              onChangeText={setMUnit}
              placeholder={pLoc.unit}
              placeholderTextColor={palette.muted}
              style={[
                styles.input,
                styles.col,
                {
                  backgroundColor: palette.surfaceSoft,
                  borderColor: palette.border,
                  color: palette.foreground,
                },
              ]}
            />
          </View>
          <TextInput
            value={mPrice}
            onChangeText={setMPrice}
            placeholder={pLoc.unitPrice}
            placeholderTextColor={palette.muted}
            keyboardType="decimal-pad"
            style={[
              styles.input,
              {
                backgroundColor: palette.surfaceSoft,
                borderColor: palette.border,
                color: palette.foreground,
              },
            ]}
          />
          <View style={styles.rowTwo}>
            <Pressable
              onPress={() => void handleAddManual()}
              style={[styles.saveBtn, { backgroundColor: palette.forest }]}
            >
              <Text style={[styles.saveBtnText, { color: palette.forestForeground }]}>
                {pLoc.save}
              </Text>
            </Pressable>
            <Pressable
              onPress={() => setAddingManual(false)}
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

      {/* Materials List */}
      {project.materials.length === 0 ? (
        <View
          style={[
            styles.emptyCard,
            { backgroundColor: palette.surface, borderColor: palette.border },
          ]}
        >
          <View style={[styles.emptyIcon, { backgroundColor: palette.surfaceAccent }]}>
            <Package size={24} color={palette.forest} />
          </View>
          <Text style={[styles.emptyTitle, { color: palette.foreground }]}>
            {pLoc.emptyMaterials}
          </Text>
          <Text style={[styles.emptyBody, { color: palette.muted }]}>
            {pLoc.emptyMaterialsBody}
          </Text>
        </View>
      ) : (
        <View style={styles.list}>
          {project.materials.map((item) => {
            const subtotal = calculateMaterialSubtotal(item);
            const isEditing = editingId === item.id;

            if (isEditing) {
              return (
                <View
                  key={item.id}
                  style={[
                    styles.formCard,
                    { backgroundColor: palette.surface, borderColor: palette.forest },
                  ]}
                >
                  <TextInput
                    value={eName}
                    onChangeText={setEName}
                    placeholder={pLoc.materialName}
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
                  <View style={styles.rowTwo}>
                    <TextInput
                      value={eQty}
                      onChangeText={setEQty}
                      placeholder={pLoc.quantity}
                      placeholderTextColor={palette.muted}
                      keyboardType="decimal-pad"
                      style={[
                        styles.input,
                        styles.col,
                        {
                          backgroundColor: palette.surfaceSoft,
                          borderColor: palette.border,
                          color: palette.foreground,
                        },
                      ]}
                    />
                    <TextInput
                      value={eUnit}
                      onChangeText={setEUnit}
                      placeholder={pLoc.unit}
                      placeholderTextColor={palette.muted}
                      style={[
                        styles.input,
                        styles.col,
                        {
                          backgroundColor: palette.surfaceSoft,
                          borderColor: palette.border,
                          color: palette.foreground,
                        },
                      ]}
                    />
                  </View>
                  <TextInput
                    value={ePrice}
                    onChangeText={setEPrice}
                    placeholder={pLoc.unitPrice}
                    placeholderTextColor={palette.muted}
                    keyboardType="decimal-pad"
                    style={[
                      styles.input,
                      {
                        backgroundColor: palette.surfaceSoft,
                        borderColor: palette.border,
                        color: palette.foreground,
                      },
                    ]}
                  />
                  <View style={styles.rowTwo}>
                    <Pressable
                      onPress={() => void handleSaveEdit(item.id)}
                      style={[styles.saveBtn, { backgroundColor: palette.forest }]}
                    >
                      <Text style={[styles.saveBtnText, { color: palette.forestForeground }]}>
                        {pLoc.save}
                      </Text>
                    </Pressable>
                    <Pressable
                      onPress={() => setEditingId(null)}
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
              );
            }

            return (
              <View
                key={item.id}
                style={[
                  styles.materialCard,
                  {
                    backgroundColor: item.purchased ? palette.surfaceSoft : palette.surface,
                    borderColor: item.purchased ? palette.forest : palette.border,
                  },
                ]}
              >
                <Pressable
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: item.purchased }}
                  onPress={() => void handleTogglePurchased(item)}
                  hitSlop={8}
                  style={[
                    styles.checkbox,
                    {
                      backgroundColor: item.purchased ? palette.forest : palette.surface,
                      borderColor: item.purchased ? palette.forest : palette.border,
                    },
                  ]}
                >
                  {item.purchased && (
                    <Check size={15} color={palette.forestForeground} strokeWidth={2.5} />
                  )}
                </Pressable>

                <View style={styles.materialBody}>
                  <Text
                    style={[
                      styles.materialName,
                      {
                        color: item.purchased ? palette.muted : palette.foreground,
                        textDecorationLine: item.purchased ? "line-through" : "none",
                      },
                    ]}
                  >
                    {item.name}
                  </Text>
                  <Text style={[styles.materialMeta, { color: palette.muted }]}>
                    {item.quantity} {item.unit} × {item.unitPrice.toFixed(2)} ={" "}
                    <Text style={{ color: palette.forest, fontWeight: "700" }}>
                      {subtotal.toFixed(2)}
                    </Text>
                  </Text>
                </View>

                <View style={styles.materialActions}>
                  <Pressable
                    accessibilityLabel={pLoc.editMaterial}
                    onPress={() => startEdit(item)}
                    hitSlop={6}
                    style={styles.actionIconBtn}
                  >
                    <Edit3 size={16} color={palette.forest} />
                  </Pressable>
                  <Pressable
                    accessibilityLabel={pLoc.deleteMaterial}
                    onPress={() => void handleDeleteMaterial(item.id)}
                    hitSlop={6}
                    style={styles.actionIconBtn}
                  >
                    <Trash2 size={16} color={palette.errorText} />
                  </Pressable>
                </View>
              </View>
            );
          })}
        </View>
      )}
    </HomeCalcContainer>
  );
}

const styles = StyleSheet.create({
  summaryCard: {
    borderRadius: radius.xl,
    padding: spacing.xl,
    gap: spacing.sm,
  },
  summaryTitle: {
    fontSize: 12,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 1,
    opacity: 0.9,
  },
  summaryTotal: {
    fontSize: 30,
    fontWeight: "800",
  },
  summaryRow: {
    flexDirection: "row",
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  summaryPill: {
    flex: 1,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: 2,
  },
  pillLabel: {
    fontSize: 11,
    opacity: 0.85,
  },
  pillValue: {
    fontSize: 15,
    fontWeight: "700",
  },
  actionsWrap: {
    gap: spacing.sm,
  },
  generateBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1.5,
  },
  generateBtnText: {
    fontSize: 14,
    fontWeight: "700",
  },
  addBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
  },
  addBtnText: {
    fontSize: 14,
    fontWeight: "700",
  },
  formCard: {
    borderRadius: radius.xl,
    borderWidth: 1.5,
    padding: spacing.lg,
    gap: spacing.md,
  },
  formTitle: {
    fontSize: 15,
    fontWeight: "700",
  },
  input: {
    borderRadius: radius.md,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    fontSize: 15,
  },
  rowTwo: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  col: {
    flex: 1,
  },
  saveBtn: {
    flex: 2,
    alignItems: "center",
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
    lineHeight: 19,
    textAlign: "center",
  },
  list: {
    gap: spacing.sm + 2,
  },
  materialCard: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.md + 2,
    gap: spacing.md,
  },
  checkbox: {
    width: 26,
    height: 26,
    borderRadius: radius.sm,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  materialBody: {
    flex: 1,
    gap: 2,
  },
  materialName: {
    fontSize: 15,
    fontWeight: "700",
  },
  materialMeta: {
    fontSize: 13,
  },
  materialActions: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  actionIconBtn: {
    padding: 6,
  },
});
