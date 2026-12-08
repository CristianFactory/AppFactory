import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  calculateConcrete,
  calculateFence,
  calculateFlooring,
  calculatePaint,
  calculateRenovation,
  calculateWood,
} from "@/features/home-calc/calculators";
import { homeCalcLocales } from "@/features/home-calc/i18n";
import { translations } from "@/locales";
vi.mock("@/components/home-calc/HomeCalcHub", () => ({
  HomeCalcHub: () => null,
}));

import "@/features/tools/register-all";
import { getRegisteredToolIds } from "@/features/tools/registry";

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
import { loadAppState, saveAppState } from "@/features/storage-adapter";
import {
  appendSavedCalculation,
  clearSavedCalculations,
  loadSavedCalculations,
} from "@/features/home-calc/history-storage";
import {
  CU_METERS_PER_CU_FOOT,
  LITERS_PER_US_GALLON,
  METERS_PER_FOOT,
  METERS_PER_INCH,
  SQ_METERS_PER_SQ_FOOT,
  areaToSqMeters,
  cuMetersToSystemVolume,
  lengthToMeters,
  litersToSystemLiquid,
  smallLengthToMeters,
} from "@/features/home-calc/units";

describe("HOME CALC unit conversions", () => {
  it("converts metric and imperial lengths, areas, volumes, and liquids accurately", () => {
    expect(lengthToMeters(10, "metric")).toBe(10);
    expect(lengthToMeters(10, "imperial")).toBeCloseTo(10 * METERS_PER_FOOT, 6);

    expect(smallLengthToMeters(100, "metric")).toBe(1);
    expect(smallLengthToMeters(12, "imperial")).toBeCloseTo(12 * METERS_PER_INCH, 6);

    expect(areaToSqMeters(10, "imperial")).toBeCloseTo(10 * SQ_METERS_PER_SQ_FOOT, 6);
    expect(cuMetersToSystemVolume(1, "imperial")).toBeCloseTo(1 / CU_METERS_PER_CU_FOOT, 6);
    expect(litersToSystemLiquid(LITERS_PER_US_GALLON, "imperial")).toBeCloseTo(1, 6);
  });
});

describe("HOME CALC calculators", () => {
  it("calculates paint exact liters and cans by selectable capacity", () => {
    const res = calculatePaint({
      system: "metric",
      wallArea: "40",
      ceilingArea: "12",
      doorsCount: "2",
      doorArea: "2",
      windowsCount: "2",
      windowArea: "1.5",
      coats: "2",
      coveragePerUnit: "10",
      wastePercent: "10",
      canCapacity: "2.5",
    });
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    // gross = 52, openings = 7, net = 45, totalArea = 45 * 2 * 1.1 = 99, exact = 9.9 L
    // 9.9 / 2.5 = 3.96 -> 4 cans = 10 L
    expect(res.data.grossArea).toBe(52);
    expect(res.data.openingsArea).toBe(7);
    expect(res.data.netArea).toBe(45);
    expect(res.data.totalPaintArea).toBe(99);
    expect(res.data.exactLiquid).toBe(9.9);
    expect(res.data.purchasedLiquid).toBe(10);
    expect(res.data.cansNeeded).toBe(4);
    expect(res.data.totalFromCans).toBe(10);

    const fourLiterCans = calculatePaint({
      system: "metric",
      wallArea: "40",
      ceilingArea: "12",
      doorsCount: "2",
      doorArea: "2",
      windowsCount: "2",
      windowArea: "1.5",
      coats: "2",
      coveragePerUnit: "10",
      wastePercent: "10",
      canCapacity: "4",
    });
    expect(fourLiterCans.ok).toBe(true);
    if (fourLiterCans.ok) {
      // 9.9 / 4 = 2.475 -> 3 cans = 12 L, while exactLiquid stays 9.9 L
      expect(fourLiterCans.data.exactLiquid).toBe(9.9);
      expect(fourLiterCans.data.cansNeeded).toBe(3);
      expect(fourLiterCans.data.totalFromCans).toBe(12);
    }
  });

  it("calculates flooring area, waste, and rounded-up boxes", () => {
    const res = calculateFlooring({
      system: "metric",
      length: "5",
      width: "4",
      wastePercent: "10",
      coveragePerBox: "2.1",
    });
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    // net = 20, with waste = 22, exact = 22 / 2.1 = 10.48 -> 11 boxes
    expect(res.data.netArea).toBe(20);
    expect(res.data.totalAreaWithWaste).toBe(22);
    expect(res.data.exactBoxes).toBe(10.48);
    expect(res.data.purchasedBoxes).toBe(11);
  });

  it("calculates concrete volume in m3 and bags in both metric and imperial", () => {
    const metric = calculateConcrete({
      system: "metric",
      length: "4",
      width: "3",
      thickness: "10", // 10 cm = 0.1 m -> 1.2 m³
      yieldPerBag: "12.5", // 12.5 L = 0.0125 m³
      wastePercent: "0",
    });
    expect(metric.ok).toBe(true);
    if (!metric.ok) return;
    expect(metric.data.volumeM3).toBe(1.2);
    expect(metric.data.exactBags).toBe(96);
    expect(metric.data.purchasedBags).toBe(96);

    const imperial = calculateConcrete({
      system: "imperial",
      length: "10", // 10 ft
      width: "10", // 10 ft
      thickness: "6", // 6 in = 0.5 ft -> 50 ft³
      yieldPerBag: "0.6", // 0.6 ft³ per bag -> 83.33 -> 84 bags
      wastePercent: "0",
    });
    expect(imperial.ok).toBe(true);
    if (!imperial.ok) return;
    expect(imperial.data.volumeDisplay).toBeCloseTo(50, 2);
    expect(imperial.data.purchasedBags).toBe(84);
  });

  it("calculates wood volume per piece and total volume", () => {
    const res = calculateWood({
      system: "metric",
      length: "3", // 3 m
      width: "20", // 0.2 m
      thickness: "5", // 0.05 m -> 0.03 m³ per piece
      pieces: "4",
    });
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.data.volumePerPiece).toBe(0.03);
    expect(res.data.totalVolume).toBe(0.12);
    expect(res.data.faceArea).toBe(2.4);
  });

  it("calculates fence panels, partial spans, waste, and posts accurately", () => {
    // Partial span: 25m / 2m = 12 full + 1 partial (1m) -> 13 line panels, 14 posts
    const partial = calculateFence({
      system: "metric",
      totalLength: "25",
      postSpacing: "2",
      wastePercent: "0",
    });
    expect(partial.ok).toBe(true);
    if (partial.ok) {
      expect(partial.data.fullPanels).toBe(12);
      expect(partial.data.hasPartialSpan).toBe(true);
      expect(partial.data.partialSpanLength).toBe(1);
      expect(partial.data.linePanels).toBe(13);
      expect(partial.data.panels).toBe(13);
      expect(partial.data.posts).toBe(14);
    }

    // Exact multiple with waste: 24m / 2m = 12 full, 0 partial, 13 posts; 10% waste -> 14 panels
    const exactWithWaste = calculateFence({
      system: "metric",
      totalLength: "24",
      postSpacing: "2",
      wastePercent: "10",
    });
    expect(exactWithWaste.ok).toBe(true);
    if (exactWithWaste.ok) {
      expect(exactWithWaste.data.fullPanels).toBe(12);
      expect(exactWithWaste.data.hasPartialSpan).toBe(false);
      expect(exactWithWaste.data.partialSpanLength).toBe(0);
      expect(exactWithWaste.data.panels).toBe(14);
      expect(exactWithWaste.data.posts).toBe(13);
    }

    // Shorter than 1 spacing: 1.5m / 2m -> 0 full, 1 partial (1.5m), 2 posts
    const shortFence = calculateFence({
      system: "metric",
      totalLength: "1.5",
      postSpacing: "2",
      wastePercent: "0",
    });
    expect(shortFence.ok).toBe(true);
    if (shortFence.ok) {
      expect(shortFence.data.fullPanels).toBe(0);
      expect(shortFence.data.hasPartialSpan).toBe(true);
      expect(shortFence.data.partialSpanLength).toBe(1.5);
      expect(shortFence.data.panels).toBe(1);
      expect(shortFence.data.posts).toBe(2);
    }
  });

  it("calculates renovation materials for both area-yield and density-yield types", () => {
    const tiles = calculateRenovation({
      system: "metric",
      type: "tiles",
      length: "4",
      width: "3",
      unitYield: "1.44",
      wastePercent: "10",
    });
    expect(tiles.ok).toBe(true);
    if (tiles.ok) {
      expect(tiles.data.netArea).toBe(12);
      expect(tiles.data.totalAreaWithWaste).toBe(13.2);
      expect(tiles.data.purchasedUnits).toBe(10); // ceil(13.2 / 1.44 = 9.17)
    }

    const bricks = calculateRenovation({
      system: "metric",
      type: "bricks",
      length: "5",
      width: "2",
      unitYield: "25", // 25 bricks/m²
      wastePercent: "5",
    });
    expect(bricks.ok).toBe(true);
    if (bricks.ok) {
      expect(bricks.data.totalAreaWithWaste).toBe(10.5);
      expect(bricks.data.purchasedUnits).toBe(263); // ceil(10.5 * 25 = 262.5)
    }
  });

  it("rejects empty, negative, non-integer, and excessive openings inputs", () => {
    expect(
      calculateFlooring({
        system: "metric",
        length: "",
        width: "4",
        wastePercent: "10",
        coveragePerBox: "2",
      }),
    ).toEqual({ ok: false, field: "length", code: "required" });

    expect(
      calculateFlooring({
        system: "metric",
        length: "-5",
        width: "4",
        wastePercent: "10",
        coveragePerBox: "2",
      }),
    ).toEqual({ ok: false, field: "length", code: "mustBePositive" });

    expect(
      calculateWood({
        system: "metric",
        length: "3",
        width: "20",
        thickness: "5",
        pieces: "2.5",
      }),
    ).toEqual({ ok: false, field: "pieces", code: "mustBeInteger" });

    expect(
      calculatePaint({
        system: "metric",
        wallArea: "10",
        ceilingArea: "0",
        doorsCount: "3",
        doorArea: "4",
        windowsCount: "0",
        windowArea: "0",
        coats: "2",
        coveragePerUnit: "10",
        wastePercent: "0",
      }),
    ).toEqual({ ok: false, field: "doorsCount", code: "openingsExceedArea" });
  });

  it("provides complete translations for all 5 languages across shell and HOME CALC", () => {
    const collectPaths = (obj: Record<string, unknown>, prefix = ""): string[] =>
      Object.entries(obj).flatMap(([k, v]) =>
        v && typeof v === "object"
          ? collectPaths(v as Record<string, unknown>, `${prefix}${k}.`)
          : [`${prefix}${k}`],
      );

    const esPaths = collectPaths(homeCalcLocales.es).sort();
    const shellEsKeys = Object.keys(translations.es).sort();
    for (const lang of ["en", "fr", "de", "pt"] as const) {
      expect(collectPaths(homeCalcLocales[lang]).sort()).toEqual(esPaths);
      expect(homeCalcLocales[lang].appSubtitle).not.toBe(homeCalcLocales.es.appSubtitle);
      expect(Object.keys(translations[lang]).sort()).toEqual(shellEsKeys);
    }
  });

  it("persists HOME CALC history and app history across simulated restarts", async () => {
    await AsyncStorage.clear();
    await appendSavedCalculation({
      calculator: "paint",
      system: "metric",
      summary: "9.9 L · 4 botes (2.5 L)",
      formula: "test",
    });
    const saved = await loadSavedCalculations();
    expect(saved).toHaveLength(1);
    expect(saved[0]?.calculator).toBe("paint");

    await clearSavedCalculations();
    expect(await loadSavedCalculations()).toEqual([]);

    await saveAppState({
      favorites: ["home-calc"],
      history: [{ section: "home-calc", timestamp: 9999 }],
      language: "en",
      theme: "dark",
    });
    const restored = await loadAppState(getRegisteredToolIds());
    expect(restored.favorites).toEqual(["home-calc"]);
    expect(restored.history).toEqual([{ section: "home-calc", timestamp: 9999 }]);
  });
});
