export type Section = "home" | "favorites" | "history" | "settings";
export type Language = "es" | "en" | "fr" | "de" | "pt";
export type Theme = "light" | "dark" | "system";

export const appConfig = {
  name: "APP FACTORY",
  version: "1.0.0",
  defaultLanguage: "es" as Language,
  sections: ["home", "favorites", "history", "settings"] as Section[],
  supportedLanguages: [
    { id: "es" as Language, name: "Español" },
    { id: "en" as Language, name: "English" },
    { id: "fr" as Language, name: "Français" },
    { id: "de" as Language, name: "Deutsch" },
    { id: "pt" as Language, name: "Português" },
  ],
} as const;

export const sectionRoutes: Record<Section, "/(tabs)" | "/(tabs)/favorites" | "/(tabs)/history" | "/(tabs)/settings"> = {
  home: "/(tabs)",
  favorites: "/(tabs)/favorites",
  history: "/(tabs)/history",
  settings: "/(tabs)/settings",
};
