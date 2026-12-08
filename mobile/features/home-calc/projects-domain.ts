import type { Language } from "@/config/app";
import type { CalculatorId, RenovationType } from "./calculators";
import { homeCalcLocales } from "./i18n";
import { round2, type UnitSystem } from "./units";

export interface GeneratedMaterialSpec {
  key: string;
  nameKey: string;
  quantity: number;
  unit: string;
}

export interface ProjectCalculation {
  id: string;
  calculator: CalculatorId;
  system: UnitSystem;
  summary: string;
  formula: string;
  materials: GeneratedMaterialSpec[];
  createdAt: number;
}

export interface MaterialItem {
  id: string;
  /** Non-null when generated from a saved calculation; prevents duplicates on regeneration. */
  sourceKey: string | null;
  name: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  purchased: boolean;
}

export interface RenovationProject {
  id: string;
  name: string;
  notes: string;
  calculations: ProjectCalculation[];
  materials: MaterialItem[];
  createdAt: number;
  updatedAt: number;
}

export interface CostSummary {
  totalCost: number;
  purchasedCost: number;
  pendingCost: number;
  purchasedCount: number;
  totalCount: number;
}

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function createProject(
  projects: RenovationProject[],
  name: string,
  notes = "",
  now = Date.now(),
): { projects: RenovationProject[]; created: RenovationProject } {
  const trimmedName = name.trim();
  if (!trimmedName) {
    throw new Error("Project name is required");
  }
  const created: RenovationProject = {
    id: makeId("proj"),
    name: trimmedName,
    notes: notes.trim(),
    calculations: [],
    materials: [],
    createdAt: now,
    updatedAt: now,
  };
  return { projects: [created, ...projects], created };
}

export function updateProjectDetails(
  projects: RenovationProject[],
  projectId: string,
  patch: { name?: string; notes?: string },
  now = Date.now(),
): RenovationProject[] {
  return projects.map((project) => {
    if (project.id !== projectId) return project;
    const nextName = patch.name !== undefined ? patch.name.trim() : project.name;
    if (!nextName) return project;
    return {
      ...project,
      name: nextName,
      notes: patch.notes !== undefined ? patch.notes.trim() : project.notes,
      updatedAt: now,
    };
  });
}

export function deleteProject(
  projects: RenovationProject[],
  projectId: string,
): RenovationProject[] {
  return projects.filter((p) => p.id !== projectId);
}

export function addCalculationToProject(
  projects: RenovationProject[],
  projectId: string,
  calc: Omit<ProjectCalculation, "id" | "createdAt">,
  now = Date.now(),
): RenovationProject[] {
  const entry: ProjectCalculation = {
    ...calc,
    id: makeId("calc"),
    createdAt: now,
  };
  return projects.map((project) =>
    project.id === projectId
      ? {
          ...project,
          calculations: [entry, ...project.calculations],
          updatedAt: now,
        }
      : project,
  );
}

export function removeCalculationFromProject(
  projects: RenovationProject[],
  projectId: string,
  calculationId: string,
  now = Date.now(),
): RenovationProject[] {
  return projects.map((project) =>
    project.id === projectId
      ? {
          ...project,
          calculations: project.calculations.filter((c) => c.id !== calculationId),
          updatedAt: now,
        }
      : project,
  );
}

export function resolveMaterialName(nameKey: string, language: Language): string {
  const loc = homeCalcLocales[language];
  const map: Record<string, string> = {
    paint: loc.calculators.paint.title,
    flooring: loc.calculators.flooring.title,
    concrete: loc.calculators.concrete.title,
    wood: loc.calculators.wood.title,
    fencePanels: loc.outputs.panels,
    fencePosts: loc.outputs.posts,
    tiles: loc.renovationTypes.tiles,
    drywall: loc.renovationTypes.drywall,
    bricks: loc.renovationTypes.bricks,
    plaster: loc.renovationTypes.plaster,
  };
  return map[nameKey] ?? nameKey;
}

export function resolveRenovationMaterialKey(type: RenovationType): string {
  return type;
}

/**
 * Generates or updates materials from saved calculations without duplicating items
 * that share the same sourceKey, while preserving manual items, prices, and purchased state.
 */
export function generateMaterialsFromCalculations(
  project: RenovationProject,
  language: Language,
  now = Date.now(),
): RenovationProject {
  const existingBySource = new Map<string, MaterialItem>();
  for (const item of project.materials) {
    if (item.sourceKey) {
      existingBySource.set(item.sourceKey, item);
    }
  }

  const manualItems = project.materials.filter((m) => m.sourceKey === null);
  const generatedItems: MaterialItem[] = [];
  const seenSourceKeys = new Set<string>();

  for (const calc of project.calculations) {
    for (const spec of calc.materials) {
      const sourceKey = `${calc.id}:${spec.key}`;
      if (seenSourceKeys.has(sourceKey)) continue;
      seenSourceKeys.add(sourceKey);

      const previous = existingBySource.get(sourceKey);
      if (previous) {
        generatedItems.push({
          ...previous,
          quantity: spec.quantity,
          unit: spec.unit,
        });
      } else {
        generatedItems.push({
          id: makeId("mat"),
          sourceKey,
          name: resolveMaterialName(spec.nameKey, language),
          quantity: spec.quantity,
          unit: spec.unit,
          unitPrice: 0,
          purchased: false,
        });
      }
    }
  }

  return {
    ...project,
    materials: [...generatedItems, ...manualItems],
    updatedAt: now,
  };
}

export function addManualMaterial(
  project: RenovationProject,
  input: { name: string; quantity: number; unit: string; unitPrice?: number },
  now = Date.now(),
): RenovationProject {
  const trimmedName = input.name.trim();
  if (!trimmedName || !Number.isFinite(input.quantity) || input.quantity <= 0) {
    return project;
  }
  const unitPrice =
    input.unitPrice !== undefined && Number.isFinite(input.unitPrice) && input.unitPrice >= 0
      ? round2(input.unitPrice)
      : 0;

  const item: MaterialItem = {
    id: makeId("mat"),
    sourceKey: null,
    name: trimmedName,
    quantity: round2(input.quantity),
    unit: input.unit.trim() || "u",
    unitPrice,
    purchased: false,
  };

  return {
    ...project,
    materials: [...project.materials, item],
    updatedAt: now,
  };
}

export function updateMaterialItem(
  project: RenovationProject,
  materialId: string,
  patch: Partial<Pick<MaterialItem, "name" | "quantity" | "unit" | "unitPrice" | "purchased">>,
  now = Date.now(),
): RenovationProject {
  return {
    ...project,
    materials: project.materials.map((item) => {
      if (item.id !== materialId) return item;
      return {
        ...item,
        name: patch.name !== undefined ? patch.name.trim() || item.name : item.name,
        quantity:
          patch.quantity !== undefined && Number.isFinite(patch.quantity) && patch.quantity >= 0
            ? round2(patch.quantity)
            : item.quantity,
        unit: patch.unit !== undefined ? patch.unit.trim() || item.unit : item.unit,
        unitPrice:
          patch.unitPrice !== undefined &&
          Number.isFinite(patch.unitPrice) &&
          patch.unitPrice >= 0
            ? round2(patch.unitPrice)
            : item.unitPrice,
        purchased: patch.purchased !== undefined ? patch.purchased : item.purchased,
      };
    }),
    updatedAt: now,
  };
}

export function deleteMaterialItem(
  project: RenovationProject,
  materialId: string,
  now = Date.now(),
): RenovationProject {
  return {
    ...project,
    materials: project.materials.filter((m) => m.id !== materialId),
    updatedAt: now,
  };
}

export function calculateMaterialSubtotal(item: MaterialItem): number {
  return round2(item.quantity * item.unitPrice);
}

export function calculateProjectCosts(materials: MaterialItem[]): CostSummary {
  let totalCost = 0;
  let purchasedCost = 0;
  let pendingCost = 0;
  let purchasedCount = 0;

  for (const item of materials) {
    const subtotal = calculateMaterialSubtotal(item);
    totalCost += subtotal;
    if (item.purchased) {
      purchasedCost += subtotal;
      purchasedCount += 1;
    } else {
      pendingCost += subtotal;
    }
  }

  return {
    totalCost: round2(totalCost),
    purchasedCost: round2(purchasedCost),
    pendingCost: round2(pendingCost),
    purchasedCount,
    totalCount: materials.length,
  };
}
