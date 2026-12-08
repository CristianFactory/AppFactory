import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  addCalculationToProject,
  addManualMaterial,
  calculateMaterialSubtotal,
  calculateProjectCosts,
  createProject,
  deleteMaterialItem,
  deleteProject,
  generateMaterialsFromCalculations,
  removeCalculationFromProject,
  updateMaterialItem,
  updateProjectDetails,
  type RenovationProject,
} from "@/features/home-calc/projects-domain";

vi.mock("@react-native-async-storage/async-storage", () => {
  const store = new Map<string, string>();
  return {
    default: {
      getItem: vi.fn(async (key: string) => store.get(key) ?? null),
      setItem: vi.fn(async (key: string, value: string) => {
        store.set(key, value);
      }),
      removeItem: vi.fn(async (key: string) => {
        store.delete(key);
      }),
      clear: vi.fn(async () => {
        store.clear();
      }),
    },
  };
});

import AsyncStorage from "@react-native-async-storage/async-storage";
import { loadProjects, saveProjects } from "@/features/home-calc/projects-storage";

describe("HOME CALC projects and materials", () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  it("creates, edits, and deletes projects", () => {
    let projects: RenovationProject[] = [];
    const { projects: afterCreate, created } = createProject(
      projects,
      "Reforma salón",
      "Paredes y suelo",
      100,
    );
    projects = afterCreate;
    expect(projects).toHaveLength(1);
    expect(created.name).toBe("Reforma salón");
    expect(created.notes).toBe("Paredes y suelo");

    projects = updateProjectDetails(
      projects,
      created.id,
      { name: "Salón principal", notes: "Pintura mate" },
      200,
    );
    expect(projects[0]?.name).toBe("Salón principal");
    expect(projects[0]?.notes).toBe("Pintura mate");

    projects = deleteProject(projects, created.id);
    expect(projects).toHaveLength(0);
  });

  it("saves calculations to a project and removes individual calculations", () => {
    const { projects: p1, created } = createProject([], "Baño", "");
    let projects = addCalculationToProject(p1, created.id, {
      calculator: "paint",
      system: "metric",
      summary: "5 L · 1 bote",
      formula: "formula-1",
      materials: [{ key: "cans", nameKey: "paint", quantity: 1, unit: "botes (5 L)" }],
    });
    projects = addCalculationToProject(projects, created.id, {
      calculator: "flooring",
      system: "metric",
      summary: "6 cajas",
      formula: "formula-2",
      materials: [{ key: "boxes", nameKey: "flooring", quantity: 6, unit: "cajas" }],
    });

    expect(projects[0]?.calculations).toHaveLength(2);
    const firstId = projects[0]?.calculations[0]?.id ?? "";
    projects = removeCalculationFromProject(projects, created.id, firstId);
    expect(projects[0]?.calculations).toHaveLength(1);
  });

  it("generates materials without duplicating on regeneration and preserves prices/purchased", () => {
    const { projects: p1, created } = createProject([], "Jardín", "");
    const projects = addCalculationToProject(p1, created.id, {
      calculator: "fence",
      system: "metric",
      summary: "13 paneles + 14 postes",
      formula: "fence-formula",
      materials: [
        { key: "panels", nameKey: "fencePanels", quantity: 13, unit: "paneles" },
        { key: "posts", nameKey: "fencePosts", quantity: 14, unit: "postes" },
      ],
    });

    let project = projects[0]!;
    project = generateMaterialsFromCalculations(project, "es");
    expect(project.materials).toHaveLength(2);

    // Edit unit price & mark first item purchased, plus add a manual item
    const panelsId = project.materials[0]!.id;
    project = updateMaterialItem(project, panelsId, { unitPrice: 35, purchased: true });
    project = addManualMaterial(project, {
      name: "Tornillos",
      quantity: 2,
      unit: "cajas",
      unitPrice: 8.5,
    });
    expect(project.materials).toHaveLength(3);

    // Regenerate: must NOT duplicate panels/posts and must preserve price, purchased, and manual item
    project = generateMaterialsFromCalculations(project, "es");
    expect(project.materials).toHaveLength(3);
    const updatedPanels = project.materials.find((m) => m.id === panelsId);
    expect(updatedPanels?.unitPrice).toBe(35);
    expect(updatedPanels?.purchased).toBe(true);
  });

  it("calculates subtotals, total, purchased, and pending costs accurately", () => {
    const { created } = createProject([], "Cocina", "");
    let project = addManualMaterial(created, {
      name: "Pintura",
      quantity: 3,
      unit: "botes",
      unitPrice: 22.5,
    });
    project = addManualMaterial(project, {
      name: "Azulejos",
      quantity: 10,
      unit: "cajas",
      unitPrice: 18,
    });

    const paintId = project.materials[0]!.id;
    const tileId = project.materials[1]!.id;
    expect(calculateMaterialSubtotal(project.materials[0]!)).toBe(67.5);
    expect(calculateMaterialSubtotal(project.materials[1]!)).toBe(180);

    project = updateMaterialItem(project, paintId, { purchased: true });
    let costs = calculateProjectCosts(project.materials);
    expect(costs.totalCost).toBe(247.5);
    expect(costs.purchasedCost).toBe(67.5);
    expect(costs.pendingCost).toBe(180);
    expect(costs.purchasedCount).toBe(1);
    expect(costs.totalCount).toBe(2);

    project = deleteMaterialItem(project, tileId);
    costs = calculateProjectCosts(project.materials);
    expect(costs.totalCost).toBe(67.5);
    expect(costs.pendingCost).toBe(0);
  });

  it("persists projects and materials across AsyncStorage restarts", async () => {
    const { projects: p1, created } = createProject([], "Terraza", "Suelo exterior");
    const projects = addCalculationToProject(p1, created.id, {
      calculator: "concrete",
      system: "metric",
      summary: "20 sacos",
      formula: "conc-formula",
      materials: [{ key: "bags", nameKey: "concrete", quantity: 20, unit: "sacos" }],
    });
    const withMaterials = [
      generateMaterialsFromCalculations(projects[0]!, "es"),
    ];

    await saveProjects(withMaterials);
    const restored = await loadProjects();
    expect(restored).toHaveLength(1);
    expect(restored[0]?.name).toBe("Terraza");
    expect(restored[0]?.calculations).toHaveLength(1);
    expect(restored[0]?.materials).toHaveLength(1);
  });
});
