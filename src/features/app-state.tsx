import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { appConfig, type Section } from "@/config/app";
import { translations, type TranslationKey } from "@/locales";
import {
  defaultState,
  parseState,
  recordVisit,
  storageKey,
  toggleFavorite,
  type AppState,
} from "./storage";
interface ContextValue {
  state: AppState;
  t: (key: TranslationKey) => string;
  favorite: (section: Section) => void;
  visit: (section: Section) => void;
  update: (patch: Partial<AppState>) => void;
}
const AppContext = createContext<ContextValue | null>(null);
export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(defaultState);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    try {
      setState(parseState(localStorage.getItem(storageKey)));
    } catch {
      /* Storage can be unavailable in private browsers. */
    }
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify(state));
    } catch {
      /* Keep the session usable if storage is full. */
    }
  }, [state, loaded]);
  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    function apply() {
      const dark = state.theme === "dark" || (state.theme === "system" && media.matches);
      document.documentElement.classList.toggle("dark", dark);
      document.documentElement.lang = state.language;
      const colors = appConfig.colors[dark ? "dark" : "light"];
      document.documentElement.style.setProperty("--primary", colors.primary);
      document.documentElement.style.setProperty("--accent", colors.accent);
    }
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, [state.theme, state.language]);
  const value: ContextValue = {
    state,
    t: (key) => translations[state.language][key],
    favorite: (section) =>
      setState((s) => ({ ...s, favorites: toggleFavorite(s.favorites, section) })),
    visit: (section) =>
      setState((s) => ({ ...s, history: recordVisit(s.history, section, Date.now()) })),
    update: (patch) => setState((s) => ({ ...s, ...patch })),
  };
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
export function useApp() {
  const value = useContext(AppContext);
  if (!value) throw new Error("AppProvider is required");
  return value;
}
