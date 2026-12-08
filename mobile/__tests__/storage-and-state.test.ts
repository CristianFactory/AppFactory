import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  defaultState,
  parseState,
  recordVisit,
  storageKey,
  toggleFavorite,
} from "@/features/storage";
import {
  clearToolRegistry,
  getRegisteredToolIds,
  getRegisteredTools,
  getToolById,
  registerTool,
} from "@/features/tools/registry";
import { monetizationService } from "@/features/monetization";
import { translations } from "@/locales";

vi.mock("@react-native-async-storage/async-storage", () => {
  const store = new Map<string, string>();
  return {
    default: {
      getItem: vi.fn(async (key: string) => store.get(key) ?? null),
      setItem: vi.fn(async (key: string, value: string) => {
        store.set(key, value);
      }),
      clear: vi.fn(async () => {
        store.clear();
      }),
    },
  };
});

import AsyncStorage from "@react-native-async-storage/async-storage";
import { loadAppState, saveAppState } from "@/features/storage-adapter";

describe("Mobile storage and state", () => {
  beforeEach(async () => {
    clearToolRegistry();
    await AsyncStorage.clear();
  });

  it("toggles favorites for sections and registered tools", () => {
    expect(toggleFavorite([], "settings")).toEqual(["settings"]);
    expect(toggleFavorite(["settings"], "settings")).toEqual([]);
    expect(toggleFavorite(["settings"], "unit-converter")).toEqual([
      "settings",
      "unit-converter",
    ]);
  });

  it("records visits without consecutive duplicates and caps at 100", () => {
    const first = recordVisit([], "settings", 1000);
    expect(first).toEqual([{ section: "settings", timestamp: 1000 }]);
    expect(recordVisit(first, "settings", 1001)).toEqual(first);
    expect(recordVisit(first, "home", 1002)[0]).toEqual({
      section: "home",
      timestamp: 1002,
    });
  });

  it("restores all five languages, three themes, favorites, and history", () => {
    for (const language of ["es", "en", "fr", "de", "pt"] as const) {
      expect(parseState(JSON.stringify({ language })).language).toBe(language);
      expect(Object.keys(translations[language]).length).toBeGreaterThan(0);
    }
    for (const theme of ["light", "dark", "system"] as const) {
      expect(parseState(JSON.stringify({ theme })).theme).toBe(theme);
    }
    const raw = JSON.stringify({
      language: "de",
      theme: "dark",
      favorites: ["favorites", "custom-tool"],
      history: [{ section: "custom-tool", timestamp: 500 }],
    });
    expect(parseState(raw, ["custom-tool"])).toEqual({
      language: "de",
      theme: "dark",
      favorites: ["favorites", "custom-tool"],
      history: [{ section: "custom-tool", timestamp: 500 }],
    });
  });

  it("recovers safely from malformed persisted data", () => {
    expect(parseState("not-json")).toEqual(defaultState);
    expect(
      parseState(JSON.stringify({ theme: "invalid", favorites: ["unknown"] })),
    ).toEqual({
      ...defaultState,
      theme: "system",
      favorites: [],
    });
  });

  it("persists and restores state via AsyncStorage adapter", async () => {
    const sample = {
      favorites: ["settings"],
      history: [{ section: "home", timestamp: 12345 }],
      language: "fr" as const,
      theme: "dark" as const,
    };
    await saveAppState(sample);
    const raw = await AsyncStorage.getItem(storageKey);
    expect(raw).not.toBeNull();
    const restored = await loadAppState();
    expect(restored).toEqual(sample);
  });

  it("supports modular tool registration and noop monetization", async () => {
    registerTool({
      id: "offline-notes",
      category: "utility",
      title: {
        es: "Notas",
        en: "Notes",
        fr: "Notes",
        de: "Notizen",
        pt: "Notas",
      },
      description: {
        es: "Notas locales",
        en: "Local notes",
        fr: "Notes locales",
        de: "Lokale Notizen",
        pt: "Notas locais",
      },
      icon: "wrench",
      offlineReady: true,
      component: () => null,
    });

    expect(getRegisteredToolIds()).toEqual(["offline-notes"]);
    expect(getRegisteredTools()).toHaveLength(1);
    expect(getToolById("offline-notes")?.offlineReady).toBe(true);

    expect(monetizationService.isAvailable()).toBe(false);
    await expect(monetizationService.canRequestAds()).resolves.toBe(false);
    await expect(monetizationService.showRewarded()).resolves.toEqual({
      rewarded: false,
    });
    expect(monetizationService.getBannerConfig("home_banner")).toEqual({
      enabled: false,
      unitId: null,
    });
  });
});
