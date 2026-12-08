import type { ComponentType } from "react";
import type { Language } from "@/config/app";

export type ToolCategory = "utility" | "productivity" | "converter" | "custom";

export interface ToolDefinition {
  /** Unique identifier used for routing, favorites, and history tracking. */
  id: string;
  category: ToolCategory;
  /** Localized display title per supported language. */
  title: Record<Language, string>;
  /** Localized short subtitle per supported language. */
  description: Record<Language, string>;
  /** Icon name mapped in the native UI layer (e.g. "wrench", "calculator"). */
  icon: "wrench" | "sparkles" | "layers" | "compass";
  /** Indicates whether the tool works 100% offline. */
  offlineReady: boolean;
  /** Native React component rendered when opening /tool/[id]. */
  component: ComponentType<{ toolId: string }>;
}
