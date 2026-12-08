export interface ThemePalette {
  background: string;
  surface: string;
  surfaceMuted: string;
  foreground: string;
  mutedForeground: string;
  primary: string;
  primaryForeground: string;
  accent: string;
  accentForeground: string;
  border: string;
  destructive: string;
  destructiveForeground: string;
  tabBar: string;
  tabBarBorder: string;
  statusBarStyle: "dark" | "light";
}

// Translated from the web app's OKLCH emerald/neutral tokens to native hex colors.
export const palettes: Record<"light" | "dark", ThemePalette> = {
  light: {
    background: "#F8FAF9",
    surface: "#FFFFFF",
    surfaceMuted: "#F1F5F3",
    foreground: "#1C2420",
    mutedForeground: "#66756D",
    primary: "#129B5C",
    primaryForeground: "#FAFCFB",
    accent: "#E7F6EE",
    accentForeground: "#0E7A48",
    border: "#E1E9E4",
    destructive: "#DC2626",
    destructiveForeground: "#FFFFFF",
    tabBar: "#FFFFFF",
    tabBarBorder: "#E1E9E4",
    statusBarStyle: "dark",
  },
  dark: {
    background: "#0E1311",
    surface: "#161D19",
    surfaceMuted: "#1E2822",
    foreground: "#F2F7F4",
    mutedForeground: "#97A89F",
    primary: "#3CD086",
    primaryForeground: "#0A1F14",
    accent: "#1C3527",
    accentForeground: "#6BE2A4",
    border: "#25312B",
    destructive: "#EF4444",
    destructiveForeground: "#FFFFFF",
    tabBar: "#131916",
    tabBarBorder: "#25312B",
    statusBarStyle: "light",
  },
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  full: 9999,
} as const;
