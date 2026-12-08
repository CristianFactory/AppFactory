import AsyncStorage from "@react-native-async-storage/async-storage";
import type { RenovationProject } from "./projects-domain";

export const projectsStorageKey = "home-calc:projects:v1";

export async function loadProjects(): Promise<RenovationProject[]> {
  try {
    const raw = await AsyncStorage.getItem(projectsStorageKey);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is RenovationProject =>
        Boolean(item) &&
        typeof item === "object" &&
        typeof (item as RenovationProject).id === "string" &&
        typeof (item as RenovationProject).name === "string" &&
        Array.isArray((item as RenovationProject).calculations) &&
        Array.isArray((item as RenovationProject).materials),
    );
  } catch {
    return [];
  }
}

export async function saveProjects(projects: RenovationProject[]): Promise<void> {
  try {
    await AsyncStorage.setItem(projectsStorageKey, JSON.stringify(projects));
  } catch {
    /* Keep usable if device storage is unavailable. */
  }
}
