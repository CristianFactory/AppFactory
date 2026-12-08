import AsyncStorage from "@react-native-async-storage/async-storage";
import { defaultState, parseState, storageKey, type AppState } from "./storage";

/**
 * Loads persisted AppState from AsyncStorage, falling back to defaultState offline or on error.
 */
export async function loadAppState(extraValidIds: readonly string[] = []): Promise<AppState> {
  try {
    const raw = await AsyncStorage.getItem(storageKey);
    return parseState(raw, extraValidIds);
  } catch {
    return { ...defaultState };
  }
}

/**
 * Persists AppState to AsyncStorage without throwing if device storage is temporarily unavailable.
 */
export async function saveAppState(state: AppState): Promise<void> {
  try {
    await AsyncStorage.setItem(storageKey, JSON.stringify(state));
  } catch {
    /* Keep the session usable if storage is unavailable. */
  }
}
