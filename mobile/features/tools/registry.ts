import type { ToolDefinition } from "./types";

const registry = new Map<string, ToolDefinition>();

/**
 * Registers a modular tool or mini-app so it integrates with Home, Favorites, and History.
 */
export function registerTool(tool: ToolDefinition): void {
  registry.set(tool.id, tool);
}

/**
 * Returns all registered tools in registration order.
 */
export function getRegisteredTools(): ToolDefinition[] {
  return Array.from(registry.values());
}

/**
 * Looks up a registered tool by its unique id.
 */
export function getToolById(id: string): ToolDefinition | undefined {
  return registry.get(id);
}

/**
 * Returns the list of registered tool ids for storage validation.
 */
export function getRegisteredToolIds(): string[] {
  return Array.from(registry.keys());
}

/**
 * Clears the registry (intended for unit tests).
 */
export function clearToolRegistry(): void {
  registry.clear();
}
