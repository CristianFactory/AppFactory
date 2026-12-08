import { describe, expect, it } from "vitest";
import { parseState, recordVisit, toggleFavorite } from "@/features/storage";
describe("Local app preferences", () => {
  it("adds and removes a favorite", () => {
    expect(toggleFavorite([], "settings")).toEqual(["settings"]);
    expect(toggleFavorite(["settings"], "settings")).toEqual([]);
  });
  it("records real navigation without consecutive duplicates", () => {
    const first = recordVisit([], "settings", 123);
    expect(first).toEqual([{ section: "settings", timestamp: 123 }]);
    expect(recordVisit(first, "settings", 124)).toEqual(first);
    expect(recordVisit(first, "home", 125)[0]).toEqual({ section: "home", timestamp: 125 });
  });
  it("restores local language, theme, favorites and history", () => {
    const state = {
      language: "fr",
      theme: "dark",
      favorites: ["settings"],
      history: [{ section: "home", timestamp: 123 }],
    };
    expect(parseState(JSON.stringify(state))).toEqual(state);
  });
  it("supports all five requested languages", () => {
    for (const language of ["es", "en", "fr", "de", "pt"])
      expect(parseState(JSON.stringify({ language })).language).toBe(language);
  });
  it("recovers from malformed local data", () => {
    expect(parseState("broken").favorites).toEqual([]);
    expect(parseState(JSON.stringify({ theme: "invalid", favorites: ["unknown"] })).theme).toBe(
      "system",
    );
    expect(parseState(JSON.stringify({ favorites: ["unknown"] })).favorites).toEqual([]);
  });
});
