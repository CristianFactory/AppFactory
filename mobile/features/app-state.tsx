import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useColorScheme } from "react-native";
import { palettes, type ThemePalette } from "@/constants/theme";
import { translations, type TranslationKey } from "@/locales";
import {
  defaultState,
  recordVisit,
  toggleFavorite,
  type AppState,
  type TargetId,
} from "./storage";
import { loadAppState, saveAppState } from "./storage-adapter";
import "@/features/tools/register-all";
import { getRegisteredToolIds } from "./tools/registry";

interface AppContextValue {
  state: AppState;
  loaded: boolean;
  resolvedTheme: "light" | "dark";
  colors: ThemePalette;
  t: (key: TranslationKey) => string;
  favorite: (target: TargetId) => void;
  visit: (target: TargetId) => void;
  clearHistory: () => void;
  update: (patch: Partial<AppState>) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const systemScheme = useColorScheme();
  const [state, setState] = useState<AppState>(defaultState);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    loadAppState(getRegisteredToolIds()).then((restored) => {
      if (!active) return;
      setState(restored);
      setLoaded(true);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!loaded) return;
    void saveAppState(state);
  }, [state, loaded]);

  const resolvedTheme: "light" | "dark" =
    state.theme === "system" ? (systemScheme === "dark" ? "dark" : "light") : state.theme;

  const colors = palettes[resolvedTheme];

  const t = useCallback(
    (key: TranslationKey) => translations[state.language][key],
    [state.language],
  );

  const favorite = useCallback((target: TargetId) => {
    setState((prev) => ({ ...prev, favorites: toggleFavorite(prev.favorites, target) }));
  }, []);

  const visit = useCallback((target: TargetId) => {
    setState((prev) => ({
      ...prev,
      history: recordVisit(prev.history, target, Date.now()),
    }));
  }, []);

  const clearHistory = useCallback(() => {
    setState((prev) => ({ ...prev, history: [] }));
  }, []);

  const update = useCallback((patch: Partial<AppState>) => {
    setState((prev) => ({ ...prev, ...patch }));
  }, []);

  const value = useMemo<AppContextValue>(
    () => ({
      state,
      loaded,
      resolvedTheme,
      colors,
      t,
      favorite,
      visit,
      clearHistory,
      update,
    }),
    [state, loaded, resolvedTheme, colors, t, favorite, visit, clearHistory, update],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const value = useContext(AppContext);
  if (!value) throw new Error("useApp must be used inside AppProvider");
  return value;
}
