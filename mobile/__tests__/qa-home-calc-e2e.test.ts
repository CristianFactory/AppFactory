import { beforeEach, describe, expect, it, vi } from "vitest";
import { calculateFlooring, calculatePaint } from "@/features/home-calc/calculators";
import { homeCalcLocales } from "@/features/home-calc/i18n";
import {
  addCalculationToProject,
  calculateMaterialSubtotal,
  calculateProjectCosts,
  createProject,
  generateMaterialsFromCalculations,
  updateMaterialItem,
} from "@/features/home-calc/projects-domain";
import { homeCalcPalettes } from "@/features/home-calc/theme";

const mockStore = new Map<string, string>();

vi.mock("@react-native-async-storage/async-storage", () => ({
  default: {
    getItem: vi.fn(async (key: string) => mockStore.get(key) ?? null),
    setItem: vi.fn(async (key: string, value: string) => {
      mockStore.set(key, value);
    }),
    removeItem: vi.fn(async (key: string) => {
      mockStore.delete(key);
    }),
    clear: vi.fn(async () => {
      mockStore.clear();
    }),
  },
}));

import { loadProjects, saveProjects } from "@/features/home-calc/projects-storage";

describe("QA Suite - HOME CALC (Pruebas 1 a 5)", () => {
  beforeEach(() => {
    mockStore.clear();
  });

  it("PRUEBA 1-5: flujo completo de proyecto, pintura, suelo, materiales sin duplicados, costes y persistencia", async () => {
    // PRUEBA 1: Crear proyecto «Reforma del baño» con nota «Reforma completa del baño de casa»
    const { projects: createdList, created } = createProject(
      [],
      "Reforma del baño",
      "Reforma completa del baño de casa",
      1000,
    );
    await saveProjects(createdList);
    const reloadedAfterP1 = await loadProjects();
    expect(reloadedAfterP1).toHaveLength(1);
    expect(reloadedAfterP1[0]?.name).toBe("Reforma del baño");
    expect(reloadedAfterP1[0]?.notes).toBe("Reforma completa del baño de casa");

    // PRUEBA 2: Pintura (4 x 3 m, altura 2.5 m -> paredes = 2*(4+3)*2.5 = 35 m², techo = 12 m², 1 puerta 2 m², 1 ventana 1.5 m², 2 capas)
    const paintRes = calculatePaint({
      system: "metric",
      wallArea: "35",
      ceilingArea: "12",
      doorsCount: "1",
      doorArea: "2",
      windowsCount: "1",
      windowArea: "1.5",
      coats: "2",
      coveragePerUnit: "10",
      wastePercent: "0",
      canCapacity: "5",
    });
    expect(paintRes.ok).toBe(true);
    if (!paintRes.ok) return;
    // net = (35 + 12) - (2 + 1.5) = 43.5 m²; totalArea = 87 m²; exact = 8.7 L; 5L cans = 2
    expect(paintRes.data.netArea).toBe(43.5);
    expect(paintRes.data.exactLiquid).toBe(8.7);
    expect(paintRes.data.cansNeeded).toBe(2);

    // Suelo 4 x 3 m (10% desperdicio, 2 m²/caja) -> 12 * 1.1 = 13.2 / 2 = 6.6 -> 7 cajas
    const floorRes = calculateFlooring({
      system: "metric",
      length: "4",
      width: "3",
      wastePercent: "10",
      coveragePerBox: "2",
    });
    expect(floorRes.ok).toBe(true);
    if (!floorRes.ok) return;
    expect(floorRes.data.netArea).toBe(12);
    expect(floorRes.data.purchasedBoxes).toBe(7);

    const loc = homeCalcLocales.es;
    let projects = addCalculationToProject(reloadedAfterP1, created.id, {
      calculator: "paint",
      system: "metric",
      summary: `${paintRes.data.exactLiquid} ${loc.units.L} · ${paintRes.data.cansNeeded} ${loc.units.cans}`,
      formula: paintRes.formula,
      materials: [
        {
          key: "cans",
          nameKey: "paint",
          quantity: paintRes.data.cansNeeded,
          unit: `${loc.units.cans} (${paintRes.data.canCapacity} ${loc.units.L})`,
        },
      ],
    });
    projects = addCalculationToProject(projects, created.id, {
      calculator: "flooring",
      system: "metric",
      summary: `${floorRes.data.purchasedBoxes} ${loc.units.boxes}`,
      formula: floorRes.formula,
      materials: [
        {
          key: "boxes",
          nameKey: "flooring",
          quantity: floorRes.data.purchasedBoxes,
          unit: loc.units.boxes,
        },
      ],
    });
    await saveProjects(projects);

    // PRUEBA 3: Generar lista de materiales y regenerar sin duplicados
    let targetProject = (await loadProjects())[0]!;
    expect(targetProject.calculations).toHaveLength(2);
    targetProject = generateMaterialsFromCalculations(targetProject, "es");
    expect(targetProject.materials).toHaveLength(2);

    // Regenerar por segunda vez: no debe duplicar
    targetProject = generateMaterialsFromCalculations(targetProject, "es");
    expect(targetProject.materials).toHaveLength(2);

    // PRUEBA 4: Modificar precios unitarios y una cantidad, marcar un material como comprado
    const floorMat = targetProject.materials.find((m) => m.unit === loc.units.boxes)!;
    const paintMat = targetProject.materials.find((m) => m.unit.includes(loc.units.cans))!;

    targetProject = updateMaterialItem(targetProject, floorMat.id, {
      quantity: 8,
      unitPrice: 25,
      purchased: true,
    });
    targetProject = updateMaterialItem(targetProject, paintMat.id, {
      unitPrice: 32.5,
      purchased: false,
    });

    const updatedFloor = targetProject.materials.find((m) => m.id === floorMat.id)!;
    const updatedPaint = targetProject.materials.find((m) => m.id === paintMat.id)!;
    expect(calculateMaterialSubtotal(updatedFloor)).toBe(200); // 8 * 25
    expect(calculateMaterialSubtotal(updatedPaint)).toBe(65); // 2 * 32.5

    const costs = calculateProjectCosts(targetProject.materials);
    expect(costs.totalCost).toBe(265);
    expect(costs.purchasedCost).toBe(200);
    expect(costs.pendingCost).toBe(65); // 265 - 200

    // PRUEBA 5 (simulada en AsyncStorage): Guardar y recargar tras reinicio
    await saveProjects([targetProject]);
    const finalReloaded = await loadProjects();
    expect(finalReloaded).toHaveLength(1);
    const persisted = finalReloaded[0]!;
    expect(persisted.name).toBe("Reforma del baño");
    expect(persisted.calculations).toHaveLength(2);
    expect(persisted.materials).toHaveLength(2);
    expect(calculateProjectCosts(persisted.materials)).toEqual(costs);
  });

  it("Revisión adicional: paletas claro/oscuro definidas y 5 idiomas completos", () => {
    expect(homeCalcPalettes.light.background).not.toBe(homeCalcPalettes.dark.background);
    expect(homeCalcPalettes.light.forest).not.toBe(homeCalcPalettes.dark.forest);
    for (const lang of ["es", "en", "fr", "de", "pt"] as const) {
      expect(homeCalcLocales[lang].projects.title.length).toBeGreaterThan(0);
      expect(homeCalcLocales[lang].projects.pendingCost.length).toBeGreaterThan(0);
    }
  });
});
