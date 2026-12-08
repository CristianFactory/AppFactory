export interface HomeCalcPalette {
  background: string;
  surface: string;
  surfaceSoft: string;
  surfaceAccent: string;
  forest: string;
  forestDeep: string;
  forestForeground: string;
  sage: string;
  foreground: string;
  muted: string;
  border: string;
  errorBg: string;
  errorBorder: string;
  errorText: string;
}

export const homeCalcPalettes: Record<"light" | "dark", HomeCalcPalette> = {
  light: {
    background: "#FAF8F4",
    surface: "#FFFFFF",
    surfaceSoft: "#F2F6F3",
    surfaceAccent: "#E3EFE8",
    forest: "#1B4D3E",
    forestDeep: "#13382D",
    forestForeground: "#FAF8F4",
    sage: "#5E8575",
    foreground: "#15241E",
    muted: "#5A6D64",
    border: "#D9E5DD",
    errorBg: "#FEF2F2",
    errorBorder: "#FCA5A5",
    errorText: "#B91C1C",
  },
  dark: {
    background: "#0D1612",
    surface: "#14211B",
    surfaceSoft: "#1A2B23",
    surfaceAccent: "#1F392D",
    forest: "#42B883",
    forestDeep: "#2C8A61",
    forestForeground: "#0A1A13",
    sage: "#84B59E",
    foreground: "#F3F7F4",
    muted: "#97ADA2",
    border: "#253A30",
    errorBg: "#2B1414",
    errorBorder: "#7F1D1D",
    errorText: "#FCA5A5",
  },
};
