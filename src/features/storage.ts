import { appConfig, type Language, type Section, type Theme } from "@/config/app";
export interface Visit {
  section: Section;
  timestamp: number;
}
export interface AppState {
  favorites: Section[];
  history: Visit[];
  language: Language;
  theme: Theme;
}
export const storageKey = "app-factory:preferences:v1";
const sections: Section[] = ["home", "favorites", "history", "settings"];
export const defaultState: AppState = {
  favorites: [],
  history: [],
  language: appConfig.language,
  theme: "system",
};
export function toggleFavorite(favorites: Section[], section: Section): Section[] {
  return favorites.includes(section)
    ? favorites.filter((item) => item !== section)
    : [...favorites, section];
}
export function recordVisit(history: Visit[], section: Section, timestamp: number): Visit[] {
  if (history[0]?.section === section) return history;
  return [{ section, timestamp }, ...history].slice(0, 100);
}
export function parseState(raw: string | null): AppState {
  if (!raw) return { ...defaultState };
  try {
    const data: unknown = JSON.parse(raw);
    if (!data || typeof data !== "object") return { ...defaultState };
    const d = data as Record<string, unknown>;
    return {
      favorites: Array.isArray(d["favorites"])
        ? [...new Set(d["favorites"].filter((s): s is Section => sections.includes(s)))]
        : [],
      history: Array.isArray(d["history"])
        ? d["history"]
            .filter(
              (v): v is Visit =>
                v &&
                typeof v === "object" &&
                sections.includes(v.section) &&
                typeof v.timestamp === "number" &&
                Number.isFinite(v.timestamp),
            )
            .slice(0, 100)
        : [],
      language: ["es", "en", "fr", "de", "pt"].includes(String(d["language"]))
        ? (d["language"] as Language)
        : appConfig.language,
      theme: ["light", "dark", "system"].includes(String(d["theme"]))
        ? (d["theme"] as Theme)
        : "system",
    };
  } catch {
    return { ...defaultState };
  }
}
