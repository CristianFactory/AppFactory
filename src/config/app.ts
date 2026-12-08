export type Section = "home" | "favorites" | "history" | "settings";
export type Language = "es" | "en" | "fr" | "de" | "pt";
export type Theme = "light" | "dark" | "system";

// Change branding, language and visible screens here. Colors use OKLCH.
export const appConfig = {
  name: "APP FACTORY",
  logo: null as string | null,
  language: "es" as Language,
  sections: ["home", "favorites", "history", "settings"] as Section[],
  colors: {
    light: { primary: "oklch(0.55 0.17 153)", accent: "oklch(0.95 0.04 153)" },
    dark: { primary: "oklch(0.76 0.16 153)", accent: "oklch(0.28 0.04 153)" },
  },
};
export const sectionPaths = {
  home: "/",
  favorites: "/favorites",
  history: "/history",
  settings: "/settings",
} as const;
