import { appConfig, type Language, type Section, type Theme } from "@/config/app";

export type TargetId = Section | (string & {});

export interface Visit {
  section: TargetId;
  timestamp: number;
}

export interface AppState {
  favorites: TargetId[];
  history: Visit[];
  language: Language;
  theme: Theme;
}

export const storageKey = "app-factory:preferences:v1";

const defaultSections: readonly string[] = ["home", "favorites", "history", "settings"];
const validLanguages: readonly string[] = ["es", "en", "fr", "de", "pt"];
const validThemes: readonly string[] = ["light", "dark", "system"];

export const defaultState: AppState = {
  favorites: [],
  history: [],
  language: appConfig.defaultLanguage,
  theme: "system",
};

/**
 * Toggles a section or registered tool id in the favorites list.
 */
export function toggleFavorite(favorites: TargetId[], target: TargetId): TargetId[] {
  return favorites.includes(target)
    ? favorites.filter((item) => item !== target)
    : [...favorites, target];
}

/**
 * Prepends a visit entry unless it matches the most recent visit, capping history at 100 items.
 */
export function recordVisit(history: Visit[], target: TargetId, timestamp: number): Visit[] {
  if (history[0]?.section === target) return history;
  return [{ section: target, timestamp }, ...history].slice(0, 100);
}

/**
 * Safely parses persisted JSON into a validated AppState, accepting optional registered tool ids.
 */
export function parseState(
  raw: string | null,
  extraValidIds: readonly string[] = [],
): AppState {
  if (!raw) return { ...defaultState };
  try {
    const data: unknown = JSON.parse(raw);
    if (!data || typeof data !== "object") return { ...defaultState };
    const d = data as Record<string, unknown>;
    const allowedIds = new Set([...defaultSections, ...extraValidIds]);

    return {
      favorites: Array.isArray(d["favorites"])
        ? [
            ...new Set(
              d["favorites"].filter(
                (s): s is TargetId => typeof s === "string" && allowedIds.has(s),
              ),
            ),
          ]
        : [],
      history: Array.isArray(d["history"])
        ? d["history"]
            .filter(
              (v): v is Visit =>
                Boolean(v) &&
                typeof v === "object" &&
                typeof (v as Visit).section === "string" &&
                allowedIds.has((v as Visit).section) &&
                typeof (v as Visit).timestamp === "number" &&
                Number.isFinite((v as Visit).timestamp),
            )
            .slice(0, 100)
        : [],
      language: validLanguages.includes(String(d["language"]))
        ? (d["language"] as Language)
        : appConfig.defaultLanguage,
      theme: validThemes.includes(String(d["theme"])) ? (d["theme"] as Theme) : "system",
    };
  } catch {
    return { ...defaultState };
  }
}
