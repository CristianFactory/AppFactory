import AsyncStorage from "@react-native-async-storage/async-storage";
import type { CalculatorId } from "./calculators";
import type { UnitSystem } from "./units";

export interface SavedCalculation {
  id: string;
  calculator: CalculatorId;
  system: UnitSystem;
  summary: string;
  formula: string;
  timestamp: number;
}

export const homeCalcStorageKey = "home-calc:saved:v1";

export async function loadSavedCalculations(): Promise<SavedCalculation[]> {
  try {
    const raw = await AsyncStorage.getItem(homeCalcStorageKey);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.slice(0, 20) as SavedCalculation[];
  } catch {
    return [];
  }
}

export async function appendSavedCalculation(
  entry: Omit<SavedCalculation, "id" | "timestamp">,
): Promise<SavedCalculation[]> {
  const existing = await loadSavedCalculations();
  const next: SavedCalculation = {
    ...entry,
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: Date.now(),
  };
  const updated = [next, ...existing].slice(0, 20);
  try {
    await AsyncStorage.setItem(homeCalcStorageKey, JSON.stringify(updated));
  } catch {
    /* Keep usable if storage is full */
  }
  return updated;
}

export async function clearSavedCalculations(): Promise<void> {
  try {
    await AsyncStorage.removeItem(homeCalcStorageKey);
  } catch {
    /* Ignore */
  }
}
